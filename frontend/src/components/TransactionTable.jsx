function TransactionTable({ title, data, colorClass, onEdit, onDelete }) {
  return (
    <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg border border-white/20">
      <h3 className={`text-xl font-bold mb-4 ${colorClass}`}>{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-white/20">
            <tr>
              <th className="p-3 font-semibold text-gray-300">Date</th>
              <th className="p-3 font-semibold text-gray-300">Description</th>
              <th className="p-3 font-semibold text-gray-300 text-right">Amount</th>
              <th className="p-3 font-semibold text-gray-300 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((transaction) => (
              <tr key={transaction.id} className="border-b border-white/10 hover:bg-white/5">
                <td className="p-3">{transaction.date.substring(0, 10)}</td>
                <td className="p-3 font-semibold text-white">{transaction.description}</td>
                <td className={`p-3 font-bold text-right ${colorClass}`}>
                  ₹{transaction.amount.toFixed(2)}
                </td>
                <td className="p-3 text-center space-x-4">
                  <button onClick={() => onEdit(transaction)} className="font-semibold text-gray-300 hover:text-yellow-400 text-xs">Edit</button>
                  <button onClick={() => onDelete(transaction.id)} className="font-semibold text-gray-300 hover:text-red-400 text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default TransactionTable;