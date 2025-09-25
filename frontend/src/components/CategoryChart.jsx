import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { useState, useEffect } from 'react';
import api from '../api';
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function CategoryChart() {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await api.get('/api/reports/expenses-by-category');
        const { labels, data } = response.data;
        
        const colors = ['#4338ca', '#16a34a', '#f97316', '#0ea5e9', '#db2777', '#facc15'];

        setChartData({
          labels: labels,
          datasets: [{
            label: 'Expenses (₹)',
            data: data,
            backgroundColor: colors,
            borderColor: '#111827',
            borderWidth: 2,
          }],
        });
      } catch (error) { console.error('Error fetching chart data:', error) }
    };
    fetchChartData();
  }, []);

  const barChartOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false, // Allows for better scaling
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, ticks: { color: '#d1d5db' } },
      x: { 
        ticks: { callback: function(value) { return '₹' + value }, color: '#d1d5db' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }
      }
    },
  };
  
  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top', // Moved legend to the top
        labels: { color: '#e5e7eb' }
      }
    }
  };

  return (
    <section className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20">
      <h2 className="text-2xl font-bold mb-4 text-white text-center">Expenses by Category</h2>
      {/* --- REPLACED GRID WITH FLEXBOX FOR BETTER ALIGNMENT --- */}
      <div className="flex flex-col md:flex-row gap-8 items-center" style={{ height: '350px' }}>
        <div className="w-full md:w-2/5 h-full">
          <Doughnut data={chartData} options={doughnutOptions} />
        </div>
        <div className="w-full md:w-3/5 h-full">
          <Bar options={barChartOptions} data={chartData} />
        </div>
      </div>
    </section>
  );
}

export default CategoryChart;