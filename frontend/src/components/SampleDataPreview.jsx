import { Table, FileSpreadsheet } from 'lucide-react';

const sampleData = [
  { date: '2024-01-05', region: 'North', product: 'Widget A', quantity: 120, unit_price: 25.99, sales: 3118.80 },
  { date: '2024-01-05', region: 'South', product: 'Widget B', quantity: 85, unit_price: 34.50, sales: 2932.50 },
  { date: '2024-01-06', region: 'East', product: 'Widget A', quantity: 200, unit_price: 25.99, sales: 5198.00 },
  { date: '2024-01-06', region: 'West', product: 'Widget C', quantity: 150, unit_price: 19.99, sales: 2998.50 },
  { date: '2024-01-07', region: 'North', product: 'Widget B', quantity: 90, unit_price: 34.50, sales: 3105.00 },
];

const columns = ['date', 'region', 'product', 'quantity', 'unit_price', 'sales'];

export default function SampleDataPreview({ onUseSample }) {
  return (
    <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          Sample Sales Data (Preview)
        </h3>
        <button
          onClick={onUseSample}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
        >
          Use This Sample Data
        </button>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        As a data analyst, you'll recognize this: sales data with date, region, product, quantity, price, and total sales.
        Perfect for testing aggregations, grouping, and charts!
      </p>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sampleData.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                {columns.map((col) => (
                  <td key={col} className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                    {typeof row[col] === 'number' 
                      ? col === 'sales' || col === 'unit_price' 
                        ? `$${row[col].toLocaleString()}` 
                        : row[col].toLocaleString()
                      : row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <p className="text-xs text-gray-500 mt-3">
        Showing 5 of 20 rows. Full dataset has sales across 4 regions, 3 products, over 10 days.
      </p>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>Try asking:</strong> "What's the total sales by region?" or "Show me a bar chart of sales by product"
        </p>
      </div>
    </div>
  );
}
