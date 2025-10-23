'use client';
import { useState, useEffect, useCallback } from 'react';

interface EmailPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  providerId: string;
  periodStart: string;
  periodEnd: string;
}

interface EmailData {
  subject: string;
  html: string;
  providerEmail: string;
  totalVisits: number;
  totalAmount: number;
  visitDetails: Array<{
    patientName: string;
    visitDate: string;
    task: string;
    amount: number;
  }>;
}

export default function EmailPreview({ 
  isOpen, 
  onClose, 
  providerId, 
  periodStart, 
  periodEnd 
}: EmailPreviewProps) {
  const [emailData, setEmailData] = useState<EmailData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchEmailPreview = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/emails/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId,
          periodStart,
          periodEnd
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch email preview');
      }
      
      const data = await response.json();
      setEmailData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [providerId, periodStart, periodEnd]);

  useEffect(() => {
    if (isOpen && providerId) {
      fetchEmailPreview();
    }
  }, [isOpen, providerId, periodStart, periodEnd, fetchEmailPreview]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Email Preview</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading email preview...</span>
            </div>
          )}
          
          {error && (
            <div className="text-red-600 text-center py-8">
              Error: {error}
            </div>
          )}
          
          {emailData && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-3 rounded">
                <strong>Subject:</strong> {emailData.subject}
              </div>
              
              <div className="border rounded">
                <div className="bg-gray-100 px-3 py-2 text-sm font-medium">
                  Email Content Preview
                </div>
                <div 
                  className="p-4 prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: emailData.html }}
                />
              </div>
              
              <div className="bg-blue-50 p-3 rounded text-sm">
                <strong>Summary:</strong> {emailData.totalVisits} visits, Total: ${emailData.totalAmount.toFixed(2)}
              </div>
            </div>
          )}
        </div>
        
        <div className="border-t p-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

