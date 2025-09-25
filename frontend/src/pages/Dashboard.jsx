import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import TransactionForm from '../components/TransactionForm';
import DateFilter from '../components/DateFilter';
import TransactionTable from '../components/TransactionTable';
import CategoryChart from '../components/CategoryChart';
import ActivityChart from '../components/ActivityChart';
import Summary from '../components/Summary';

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [dateFilter, setDateFilter] = useState({ startDate: '', endDate: '' });
  const [editingTransaction, setEditingTransaction] = useState(null);
  const navigate = useNavigate();

  const fetchTransactions = async () => {
    try {
      const params = new URLSearchParams();
      if (dateFilter.startDate && dateFilter.endDate) {
        params.append('startDate', dateFilter.startDate);
        params.append('endDate', dateFilter.endDate);
      }
      const response = await api.get(`/api/transactions?${params.toString()}`);
      setTransactions(response.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter]);

  const handleFilter = (startDate, endDate) => {
    setDateFilter({ startDate, endDate });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await api.delete(`/api/transactions/${id}`);
        fetchTransactions();
      } catch (error) {
        console.error('Error deleting transaction:', error);
      }
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };
  
  const income = transactions.filter((t) => t.type === 'income');
  const expenses = transactions.filter((t) => t.type === 'expense');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-indigo-900 to-gray-900 font-sans">
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-10">
        <div className="container mx-auto p-4 max-w-5xl flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Finance Dashboard</h1>
          <button onClick={handleLogout} className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors">
            Logout
          </button>
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-6 max-w-5xl">
        <div className="flex flex-col space-y-10">
          <TransactionForm onTransactionAdded={fetchTransactions} editingTransaction={editingTransaction} setEditingTransaction={setEditingTransaction} />
          <DateFilter onFilter={handleFilter} />
          <Summary transactions={transactions} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <TransactionTable title="Income" data={income} colorClass="text-green-400" onEdit={handleEdit} onDelete={handleDelete} />
            <TransactionTable title="Expenses" data={expenses} colorClass="text-red-400" onEdit={handleEdit} onDelete={handleDelete} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <CategoryChart />
            <ActivityChart />
          </div>
        </div>
      </main>
    </div>
  );
}
export default Dashboard;