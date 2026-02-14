import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

function DataTable({ data }) {
  if (!data || data.length === 0) return null;
  
  const columns = Object.keys(data[0]);
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.slice(0, 20).map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {columns.map((col) => (
                <td key={col} className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                  {typeof row[col] === 'number' ? row[col].toLocaleString() : String(row[col])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 20 && (
        <p className="text-sm text-gray-500 mt-2 px-4">
          Showing 20 of {data.length} rows
        </p>
      )}
    </div>
  );
}

function ChartDisplay({ chartData }) {
  if (!chartData || !chartData.data) return null;

  const { type, data, x, y } = chartData;

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {type === 'bar' && (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={x} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={y} fill="#3B82F6" />
          </BarChart>
        )}
        {type === 'line' && (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={x} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={y} stroke="#3B82F6" />
          </LineChart>
        )}
        {type === 'pie' && (
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export default function ResultDisplay({ steps }) {
  const chartResults = steps
    .filter((s) => s.type === 'tool_result' && s.result?.type && ['bar', 'line', 'pie'].includes(s.result.type))
    .map((s) => s.result);

  const tableResults = steps
    .filter((s) => s.type === 'tool_result' && s.result?.type === 'dataframe')
    .map((s) => s.result);

  if (chartResults.length === 0 && tableResults.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {chartResults.map((chart, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-xl p-4">
          <h4 className="font-medium text-gray-700 mb-4">Chart Result</h4>
          <ChartDisplay chartData={chart} />
        </div>
      ))}
      {tableResults.map((table, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <h4 className="font-medium text-gray-700 p-4 border-b">Data Result</h4>
          <DataTable data={table.data} />
        </div>
      ))}
    </div>
  );
}
