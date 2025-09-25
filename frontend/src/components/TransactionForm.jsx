import { useState, useEffect, useRef } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

function TransactionForm({ onTransactionAdded, editingTransaction, setEditingTransaction }) {
  const [formData, setFormData] = useState({ description: '', amount: '', type: 'expense', category: '', date: '' });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        description: editingTransaction.description,
        amount: editingTransaction.amount,
        type: editingTransaction.type,
        category: editingTransaction.category,
        date: editingTransaction.date.substring(0, 10),
      });
    } else {
      setFormData({ description: '', amount: '', type: 'expense', category: '', date: '' });
    }
  }, [editingTransaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTransaction) {
        await api.put(`/api/transactions/${editingTransaction.id}`, formData);
      } else {
        await api.post('/api/transactions', formData);
      }
      onTransactionAdded();
      setEditingTransaction(null);
      setFormData({ description: '', amount: '', type: 'expense', category: '', date: '' });
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error('Could not save transaction.');
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const uploadToast = toast.loading('Reading your receipt...');

    const data = new FormData();
    data.append('receipt', file);

    try {
      const response = await api.post('/api/receipts/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Data from server:', response.data);

      const { amount, date } = response.data;
      
      setFormData(prevData => ({
        ...prevData,
        amount: amount || prevData.amount,
        date: date || prevData.date,
        type: 'expense',
      }));

      toast.success('Form populated from receipt! Please review and save.', { id: uploadToast });

    } catch (error) {
      toast.error('Could not read receipt.', { id: uploadToast });
      console.error('Error uploading receipt:', error);
    } finally {
      setIsUploading(false);
      event.target.value = null;
    }
  };

  return (
    <section className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">
          {editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}
        </h2>
        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          disabled={isUploading}
          className="bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Processing...' : 'Upload Receipt'}
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*,.pdf"
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" 
          name="description" 
          value={formData.description} 
          onChange={handleChange} 
          placeholder="Description" 
          className="w-full p-2 bg-black/20 border border-white/20 rounded-md text-white placeholder-gray-400" 
          required 
        />
        <div className="grid grid-cols-2 gap-4">
          <input 
            type="number" 
            name="amount" 
            value={formData.amount} 
            onChange={handleChange} 
            placeholder="Amount" 
            className="w-full p-2 bg-black/20 border border-white/20 rounded-md text-white placeholder-gray-400" 
            required 
          />
          <select 
            name="type" 
            value={formData.type} 
            onChange={handleChange} 
            className="w-full p-2 bg-black/20 border border-white/20 rounded-md text-white"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input 
            type="text" 
            name="category" 
            value={formData.category} 
            onChange={handleChange} 
            placeholder="Category" 
            className="w-full p-2 bg-black/20 border border-white/20 rounded-md text-white placeholder-gray-400" 
            required 
          />
          <input 
            type="date" 
            name="date" 
            value={formData.date} 
            onChange={handleChange} 
            className="w-full p-2 bg-black/20 border border-white/20 rounded-md text-white" 
            required 
          />
        </div>
        <button 
          type="submit" 
          className="w-full bg-gradient-to-r from-blue-500 to-teal-400 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity"
        >
          {editingTransaction ? 'Update Transaction' : 'Add Transaction'}
        </button>
      </form>
    </section>
  );
}

export default TransactionForm;