import { useState } from 'react';

function DateFilter({ onFilter }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleFilterClick = () => {
    onFilter(startDate, endDate);
  };

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4 text-white">Filter Transactions</h2>
      <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/20 flex flex-wrap items-center gap-4">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="p-2 bg-black/20 border border-white/20 rounded-md text-gray-200"
        />
        <span className="text-gray-300">to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="p-2 bg-black/20 border border-white/20 rounded-md text-gray-200"
        />
        <button
          onClick={handleFilterClick}
          className="bg-white/10 text-white p-2 rounded-md hover:bg-white/20 transition-colors font-semibold"
        >
          Filter
        </button>
      </div>
    </section>
  );
}

export default DateFilter;