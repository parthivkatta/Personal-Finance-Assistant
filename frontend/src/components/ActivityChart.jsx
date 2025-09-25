import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function ActivityChart() {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [period, setPeriod] = useState('weekly');

  useEffect(() => {
    const fetchActivityData = async () => {
      try {
        const response = await api.get(`/api/reports/activity?period=${period}`);
        const { labels, data } = response.data;
        setChartData({
          labels: labels,
          datasets: [{
            label: `Expenses (₹)`,
            data: data,
            borderColor: '#22d3ee', // Cyan
            backgroundColor: 'rgba(34, 211, 238, 0.2)',
            fill: true,
            tension: 0.1
          }],
        });
      } catch (error) { console.error('Error fetching activity data:', error) }
    };
    fetchActivityData();
  }, [period]);

  const chartTitle = period === 'weekly' ? 'Daily Expenses This Week' : 'Daily Expenses This Month';
  
  const lineChartOptions = {
    plugins: { 
      title: { display: true, text: chartTitle, color: '#e5e7eb' },
      legend: { labels: { color: '#e5e7eb' } }
    },
    scales: {
      y: { 
        beginAtZero: true,
        ticks: { color: '#d1d5db' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      },
      x: {
        ticks: { color: '#d1d5db' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      }
    },
  };

  return (
    <section className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20">
      <h2 className="text-2xl font-bold mb-4 text-white text-center">Recent Activity</h2>
      <div className="text-center mb-4">
        <button onClick={() => setPeriod('weekly')} className={`px-4 py-1 rounded-md text-sm font-semibold mr-2 transition-colors ${period === 'weekly' ? 'bg-teal-400 text-gray-900' : 'bg-white/10 hover:bg-white/20'}`}>This Week</button>
        <button onClick={() => setPeriod('monthly')} className={`px-4 py-1 rounded-md text-sm font-semibold transition-colors ${period === 'monthly' ? 'bg-teal-400 text-gray-900' : 'bg-white/10 hover:bg-white/20'}`}>This Month</button>
      </div>
      <Line data={chartData} options={lineChartOptions} />
    </section>
  );
}
export default ActivityChart;