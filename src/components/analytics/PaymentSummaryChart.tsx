'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PaymentSummaryChartProps {
  data: Array<{
    month: string;
    totalAmount: number;
    totalVisits: number;
  }>;
}

export default function PaymentSummaryChart({ data }: PaymentSummaryChartProps) {
  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Payment Summary</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => [
                name === 'totalAmount' ? `$${Number(value).toFixed(2)}` : value,
                name === 'totalAmount' ? 'Total Amount' : 'Total Visits'
              ]}
            />
            <Bar dataKey="totalAmount" fill="#3B82F6" name="totalAmount" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}