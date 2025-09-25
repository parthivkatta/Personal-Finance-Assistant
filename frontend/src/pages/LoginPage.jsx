import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import toast from 'react-hot-toast';

function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/api/auth/login', formData);
      // Store the token in localStorage
      localStorage.setItem('token', response.data.token);
      toast.success('Successfully logged in!');
      navigate('/'); // Redirect to the dashboard
    } catch (error) {
      console.error('Login error:', error.response.data);
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-indigo-900 to-gray-900 font-sans p-4">
      <div className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-md p-8 rounded-xl shadow-lg border border-white/20 space-y-6">
          <h2 className="text-3xl font-bold text-center text-white mb-6">
            Login
          </h2>
          <div className="space-y-4">
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              className="w-full p-3 bg-black/20 border border-white/20 rounded-md text-white placeholder-gray-400" 
              required
            />
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              className="w-full p-3 bg-black/20 border border-white/20 rounded-md text-white placeholder-gray-400" 
              required
            />
          </div>
          <button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-teal-400 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity">
            Sign In
          </button>
          <p className="text-center text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-teal-400 hover:underline">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;