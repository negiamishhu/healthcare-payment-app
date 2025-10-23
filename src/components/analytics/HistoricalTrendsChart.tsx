'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface HistoricalTrendsChartProps {
  data: Array<{
    month: string;
    totalAmount: number;
    totalVisits: number;
  }>;
}

export default function HistoricalTrendsChart({ data }: HistoricalTrendsChartProps) {
  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Historical Trends</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              formatter={(value, name) => [
                name === 'totalAmount' ? `$${Number(value).toFixed(2)}` : value,
                name === 'totalAmount' ? 'Total Amount' : 'Total Visits'
              ]}
            />
            <Line 
              yAxisId="left" 
              type="monotone" 
              dataKey="totalAmount" 
              stroke="#3B82F6" 
              strokeWidth={2}
              name="totalAmount"
            />
            <Line 
              yAxisId="right" 
              type="monotone" 
              dataKey="totalVisits" 
              stroke="#10B981" 
              strokeWidth={2}
              name="totalVisits"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}