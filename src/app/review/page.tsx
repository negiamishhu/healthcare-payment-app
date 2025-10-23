'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ProviderCard from '../../components/ProviderCard';
import EmailPreview from '../../components/EmailPreview';

interface PaymentSummary {
  id: string;
  providerId: string;
  providerEmail: string;
  totalVisits: number;
  totalAmount: number;
  emailSent: boolean;
  emailSentAt?: string;
  visitDetails: Array<{
    patientName: string;
    visitDate: string;
    task: string;
    amount: number;
  }>;
}

export default function ReviewPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [summaries, setSummaries] = useState<PaymentSummary[]>([]);
  const [selectedProviders, setSelectedProviders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  
  // Resend confirmation state
  const [showResendDialog, setShowResendDialog] = useState(false);
  const [pendingSend, setPendingSend] = useState<{providerIds: string[], periodStart: string, periodEnd: string} | null>(null);
  
  // Date range state
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(1); // First day of current month
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1, 0); // Last day of current month
    return date.toISOString().split('T')[0];
  });
  
  // Email preview state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewProviderId, setPreviewProviderId] = useState('');
  
  // Filter state
  const [emailFilter, setEmailFilter] = useState<'all' | 'sent' | 'not-sent'>('all');

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) router.push('/login');
  }, [session, status, router]);

  const fetchPaymentSummaries = useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      console.log(`Fetching payment summaries for ${startDate} to ${endDate}`);
      const response = await fetch(`/api/payments?start=${startDate}&end=${endDate}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Payment summaries response:', data);
        setSummaries(data.summaries || []);
        setMessage(data.summaries?.length === 0 ? 'No payment summaries found for this period. Make sure you have uploaded CSV data with visits in this date range.' : '');
      } else {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        setMessage(`Failed to load payment summaries: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setMessage(`Error loading payment summaries: ${error instanceof Error ? error.message : 'Network error'}`);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    if (session) {
      fetchPaymentSummaries();
    }
  }, [session, startDate, endDate, fetchPaymentSummaries]);

  const handleSelectProvider = (id: string, selected: boolean) => {
    const newSelected = new Set(selectedProviders);
    if (selected) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedProviders(newSelected);
  };

  const handleSelectAll = () => {
    const filteredSummaries = getFilteredSummaries();
    const allIds = new Set(filteredSummaries.map(s => s.id));
    setSelectedProviders(allIds);
  };

  const handleDeselectAll = () => {
    setSelectedProviders(new Set());
  };

  const handlePreviewEmail = (providerId: string) => {
    setPreviewProviderId(providerId);
    setPreviewOpen(true);
  };

  const handleSendEmails = async () => {
    if (selectedProviders.size === 0) return;
    
    // Check if any selected providers already have emails sent
    const selectedSummaries = summaries.filter(s => selectedProviders.has(s.id));
    const alreadySentCount = selectedSummaries.filter(s => s.emailSent).length;
    
    if (alreadySentCount > 0) {
      // Show resend confirmation dialog
      setPendingSend({
        providerIds: Array.from(selectedProviders),
        periodStart: startDate,
        periodEnd: endDate
      });
      setShowResendDialog(true);
      return;
    }
    
    // Proceed with normal send
    await performEmailSend(Array.from(selectedProviders), startDate, endDate, false);
  };

  const performEmailSend = async (providerIds: string[], periodStart: string, periodEnd: string, forceResend: boolean) => {
    setSending(true);
    try {
      const response = await fetch('/api/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerIds,
          periodStart,
          periodEnd,
          forceResend
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        setMessage(`Successfully sent ${result.sent} emails`);
        setSelectedProviders(new Set());
        fetchPaymentSummaries(); // Refresh data
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.message}`);
      }
    } catch {
      setMessage('Error sending emails');
    } finally {
      setSending(false);
    }
  };

  const handleConfirmResend = async () => {
    if (!pendingSend) return;
    
    setShowResendDialog(false);
    await performEmailSend(pendingSend.providerIds, pendingSend.periodStart, pendingSend.periodEnd, true);
    setPendingSend(null);
  };

  const handleCancelResend = () => {
    setShowResendDialog(false);
    setPendingSend(null);
  };

  const getFilteredSummaries = () => {
    return summaries.filter(summary => {
      if (emailFilter === 'sent') return summary.emailSent;
      if (emailFilter === 'not-sent') return !summary.emailSent;
      return true;
    });
  };

  const filteredSummaries = getFilteredSummaries();
  const selectedCount = selectedProviders.size;
  const canSend = selectedCount > 0 && !sending;

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  const handleNavClick = (path: string) => {
    router.push(path);
  };

  if (status === 'loading') {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return null; // Will redirect
  }

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col h-screen">
        <div className="p-6 border-b">
          <button
            onClick={() => handleNavClick('/dashboard')}
            className="text-xl font-bold text-blue-600 hover:text-blue-800 transition cursor-pointer"
          >
            Healthcare Payment Portal
          </button>
        </div>
        
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            <button
              onClick={() => handleNavClick('/upload')}
              className="w-full text-left px-4 py-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
            >
              📁 Upload Visits CSV
            </button>
            <button
              onClick={() => handleNavClick('/review')}
              className="w-full text-left px-4 py-3 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition border-2 border-green-200"
            >
              📋 Review Payment Summaries
            </button>
            
          </div>
        </nav>
        
        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <main className="p-8">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8 mt-12">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-800">Payment Review & Email Management</h1>
                <button
                  onClick={() => router.push('/dashboard')}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Dashboard
                </button>
              </div>
              <p className="text-gray-600">Review payment summaries and manage email communications with healthcare providers.</p>
            </div>
          
            {/* Date Range Filter */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-3">Filter by Date Range</h3>
              <div className="flex gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <button
                  onClick={fetchPaymentSummaries}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load Period'}
                </button>
              </div>
            </div>

            {/* Email Status Filter */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Filter by Email Status</h3>
              <div className="flex gap-4">
                <button
                  onClick={() => setEmailFilter('all')}
                  className={`px-4 py-2 rounded ${
                    emailFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  All ({summaries.length})
                </button>
                <button
                  onClick={() => setEmailFilter('not-sent')}
                  className={`px-4 py-2 rounded ${
                    emailFilter === 'not-sent' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Not Sent ({summaries.filter(s => !s.emailSent).length})
                </button>
                <button
                  onClick={() => setEmailFilter('sent')}
                  className={`px-4 py-2 rounded ${
                    emailFilter === 'sent' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Sent ({summaries.filter(s => s.emailSent).length})
                </button>
              </div>
            </div>

            {/* Bulk Actions */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <div className="flex gap-4">
                  <button
                    onClick={handleSelectAll}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Select All
                  </button>
                  <button
                    onClick={handleDeselectAll}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Deselect All
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">
                    {selectedCount} selected
                  </span>
                  <button
                    onClick={handleSendEmails}
                    disabled={!canSend}
                    className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sending ? 'Sending...' : `Send Emails to Selected`}
                  </button>
                </div>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div className={`mb-4 p-3 rounded ${
                message.includes('Successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {message}
              </div>
            )}

            {/* Provider Cards */}
            <div className="space-y-4">
              {filteredSummaries.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No payment summaries found for the selected period.
                </div>
              ) : (
                filteredSummaries.map((summary) => (
                  <ProviderCard
                    key={summary.id}
                    id={summary.id}
                    providerId={summary.providerId}
                    providerEmail={summary.providerEmail}
                    totalVisits={summary.totalVisits}
                    totalAmount={summary.totalAmount}
                    emailSent={summary.emailSent}
                    emailSentAt={summary.emailSentAt ? new Date(summary.emailSentAt) : undefined}
                    selected={selectedProviders.has(summary.id)}
                    onSelect={handleSelectProvider}
                    onPreview={handlePreviewEmail}
                  />
                ))
              )}
            </div>
            </div>
          </main>
        </div>

        {/* Email Preview Modal */}
        <EmailPreview
          isOpen={previewOpen}
          onClose={() => setPreviewOpen(false)}
          providerId={previewProviderId}
          periodStart={startDate}
          periodEnd={endDate}
        />

        {/* Resend Confirmation Dialog */}
        {showResendDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Resend Emails?</h3>
                <button
                  onClick={handleCancelResend}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Some selected providers already have emails sent. Do you want to resend emails to them?
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={handleCancelResend}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmResend}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    Resend Emails
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
