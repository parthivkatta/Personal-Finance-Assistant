const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// --- AUTHENTICATION ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { username, email, password: hashedPassword } });
    res.status(201).json({ message: 'User created successfully.', userId: user.id });
  } catch (error) { res.status(500).json({ error: 'An error occurred during registration.' }) }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials.' });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ error: 'Invalid credentials.' });
    const token = jwt.sign({ userId: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ message: 'Login successful.', token });
  } catch (error) { res.status(500).json({ error: 'An error occurred during login.' }) }
});

// --- AUTHENTICATION MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- CORE TRANSACTION ROUTES ---
app.get('/api/transactions', authenticateToken, async (req, res) => {
  const { startDate, endDate } = req.query;
  const where = { userId: req.user.userId };
  if (startDate && endDate) { where.date = { gte: new Date(startDate), lte: new Date(endDate) } }
  try {
    const transactions = await prisma.transaction.findMany({ where, orderBy: { date: 'desc' } });
    res.json(transactions);
  } catch (error) { res.status(500).json({ error: 'Error fetching transactions.' }) }
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
  const { amount, description, type, category, date } = req.body;
  try {
    const newTransaction = await prisma.transaction.create({
      data: { amount: parseFloat(amount), description, type, category, date: new Date(date), userId: req.user.userId },
    });
    res.status(201).json(newTransaction);
  } catch (error) { res.status(500).json({ error: 'Error creating transaction.' }) }
});

app.put('/api/transactions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { amount, description, type, category, date } = req.body;
  try {
    const transaction = await prisma.transaction.findFirst({ where: { id: parseInt(id), userId: req.user.userId } });
    if (!transaction) return res.status(404).json({ error: 'Transaction not found or you do not have permission.' });
    const updatedTransaction = await prisma.transaction.update({
      where: { id: parseInt(id) },
      data: { amount: parseFloat(amount), description, type, category, date: new Date(date) },
    });
    res.json(updatedTransaction);
  } catch (error) { res.status(500).json({ error: 'Error updating transaction.' }) }
});

app.delete('/api/transactions/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const transaction = await prisma.transaction.findFirst({ where: { id: parseInt(id), userId: req.user.userId } });
    if (!transaction) return res.status(404).json({ error: 'Transaction not found or you do not have permission.' });
    await prisma.transaction.delete({ where: { id: parseInt(id) } });
    res.status(204).send();
  } catch (error) { res.status(500).json({ error: 'Error deleting transaction.' }) }
});

// --- REPORTING ROUTES ---
app.get('/api/reports/expenses-by-category', authenticateToken, async (req, res) => {
  try {
    const expensesByCategory = await prisma.transaction.groupBy({
      by: ['category'],
      where: { type: 'expense', userId: req.user.userId },
      _sum: { amount: true },
    });
    const chartData = {
      labels: expensesByCategory.map(item => item.category),
      data: expensesByCategory.map(item => item._sum.amount),
    };
    res.json(chartData);
  } catch (error) { res.status(500).json({ error: 'Error fetching category report.' }) }
});

app.get('/api/reports/activity', authenticateToken, async (req, res) => {
  const { period } = req.query;
  try {
    const today = new Date();
    let startDate, endDate;
    if (period === 'monthly') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    } else {
      const dayOfWeek = today.getDay();
      startDate = new Date(today);
      startDate.setDate(today.getDate() - dayOfWeek);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
    }
    
    // --- THE BUG WAS HERE: The date filter was missing from the 'where' clause ---
    const dailyExpenses = await prisma.transaction.groupBy({
      by: ['date'],
      where: {
        type: 'expense',
        userId: req.user.userId,
        date: { gte: startDate, lte: endDate }, // This line is now correct
      },
      _sum: { amount: true },
    });

    let labels = [];
    let data = [];
    if (period === 'monthly') {
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      labels = Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, '0'));
      data = Array(daysInMonth).fill(0);
      dailyExpenses.forEach(item => { data[item.date.getDate() - 1] = Number(item._sum.amount) });
    } else {
      labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      data = Array(7).fill(0);
      dailyExpenses.forEach(item => { data[item.date.getDay()] = Number(item._sum.amount) });
    }
    res.json({ labels, data });
  } catch (error) { res.status(500).json({ error: 'An error occurred while fetching the activity report.' }) }
});

const multer = require('multer');
const { createWorker } = require('tesseract.js');

const upload = multer({ storage: multer.memoryStorage() }); // Configure multer

// --- NEW OCR ENDPOINT ---

app.post('/api/receipts/upload', authenticateToken, upload.single('receipt'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(req.file.buffer);
    await worker.terminate();

    // --- ADD THESE LINES TO DEBUG ---
    console.log("--- OCR RAW TEXT OUTPUT ---");
    console.log(text);
    console.log("---------------------------");

    let amount = null;
    let date = null;

    const amountRegex = /(?:total|amount|subtotal|bal|balance|paid)[\s:]*₹?\s*([\d,]+\.\d{2})/i;
    const amountMatch = text.match(amountRegex);
    if (amountMatch && amountMatch[1]) {
      amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    }

    const dateRegex = /(\d{1,4}[-/]\d{1,2}[-/]\d{1,4})/;
    const dateMatch = text.match(dateRegex);
    if(dateMatch && dateMatch[1]) {
      const parsedDate = new Date(dateMatch[1].replace(/-/g, '/'));
      if (!isNaN(parsedDate)) {
        date = parsedDate.toISOString().substring(0, 10);
      }
    }

    res.json({ amount, date });

  } catch (error) {
    console.error('OCR Error:', error);
    res.status(500).json({ error: 'Failed to process receipt.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});