'use client';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ProviderPerformanceChartProps {
  data: Array<{
    providerEmail: string;
    totalAmount: number;
    totalVisits: number;
    averageAmount: number;
  }>;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];

export default function ProviderPerformanceChart({ data }: ProviderPerformanceChartProps) {
  const chartData = data.map((provider) => ({
    name: provider.providerEmail.split('@')[0], // Use email prefix as name
    value: provider.totalAmount,
    fullName: provider.providerEmail,
    visits: provider.totalVisits
  }));

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Provider Performance</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} // eslint-disable-line @typescript-eslint/no-explicit-any
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => [
                `$${Number(value).toFixed(2)}`,
                'Total Amount'
              ]}
              labelFormatter={(label) => {
                return label;
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}