import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register the necessary components for Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
// Set default chart text color for the dark theme
ChartJS.defaults.color = '#e5e7eb'; // Tailwind's gray-200

function Summary({ transactions }) {
  // Calculate totals from the transactions prop
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  const balance = totalIncome - totalExpenses;

  // Prepare data for the bar chart
  const chartData = {
    labels: ['Financial Summary'],
    datasets: [
      {
        label: 'Income',
        data: [totalIncome],
        backgroundColor: 'rgba(52, 211, 153, 0.7)', // Green-400
        borderColor: 'rgb(52, 211, 153)',
        borderWidth: 1,
      },
      {
        label: 'Expenses',
        data: [totalExpenses],
        backgroundColor: 'rgba(251, 113, 133, 0.7)', // Rose-400
        borderColor: 'rgb(251, 113, 133)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Income vs. Expenses', color: '#e5e7eb' },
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
    <section>
      <h2 className="text-2xl font-bold mb-4 text-white">Financial Summary</h2>
      <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <p className="text-lg text-gray-300 font-semibold">Total Income</p>
            <p className="text-3xl font-bold text-green-400">₹{totalIncome.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-lg text-gray-300 font-semibold">Total Expenses</p>
            <p className="text-3xl font-bold text-rose-400">₹{totalExpenses.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-lg text-gray-300 font-semibold">Balance</p>
            <p className={`text-3xl font-bold ${balance >= 0 ? 'text-sky-400' : 'text-rose-400'}`}>
              ₹{balance.toFixed(2)}
            </p>
          </div>
        </div>
        {/* Bar Chart */}
        <div className="max-w-xl mx-auto">
          <Bar options={chartOptions} data={chartData} />
        </div>
      </div>
    </section>
  );
}

export default Summary;