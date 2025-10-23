'use client';
import { useState } from 'react';

interface ProviderCardProps {
  id: string;
  providerId: string;
  providerEmail: string;
  totalVisits: number;
  totalAmount: number;
  emailSent: boolean;
  emailSentAt?: Date;
  onSelect: (id: string, selected: boolean) => void;
  onPreview: (providerId: string) => void;
  selected: boolean;
}

export default function ProviderCard({
  id,
  providerId,
  providerEmail,
  totalVisits,
  totalAmount,
  emailSent,
  emailSentAt,
  onSelect,
  onPreview,
  selected
}: ProviderCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSelect = (checked: boolean) => {
    onSelect(id, checked);
  };

  const handlePreview = async () => {
    setIsLoading(true);
    try {
      await onPreview(providerId);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`border rounded-lg p-4 transition-all ${
      selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => handleSelect(e.target.checked)}
            className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <div>
            <h3 className="font-semibold text-gray-900">{providerEmail}</h3>
            <p className="text-sm text-gray-500">
              {totalVisits} visit{totalVisits !== 1 ? 's' : ''} • ${totalAmount.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            emailSent 
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {emailSent ? 'Email Sent' : 'Not Sent'}
          </span>
          {emailSentAt && (
            <span className="text-xs text-gray-500">
              {new Date(emailSentAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          <span className="font-medium">Total Amount:</span> ${totalAmount.toFixed(2)}
        </div>
        <button
          onClick={handlePreview}
          disabled={isLoading}
          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Loading...' : 'Preview Email'}
        </button>
      </div>
    </div>
  );
}
