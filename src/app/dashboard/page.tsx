'use client';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import MetricsCards from '../../components/analytics/MetricsCards';
import PaymentSummaryChart from '../../components/analytics/PaymentSummaryChart';
import ProviderPerformanceChart from '../../components/analytics/ProviderPerformanceChart';
import HistoricalTrendsChart from '../../components/analytics/HistoricalTrendsChart';

interface AnalyticsData {
  totalPayments: number;
  totalVisits: number;
  averagePayment: number;
  topProviders: Array<{
    providerEmail: string;
    totalAmount: number;
    totalVisits: number;
    averageAmount: number;
  }>;
  monthlyData: Array<{
    month: string;
    totalAmount: number;
    totalVisits: number;
  }>;
  providerData: Array<{
    providerEmail: string;
    totalAmount: number;
    totalVisits: number;
    averageAmount: number;
  }>;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    if (status === 'loading') return; // Still loading
    if (!session) router.push('/login');
  }, [session, status, router]);

  useEffect(() => {
    if (session) {
      fetchAnalyticsData();
      
      // Check if welcome modal should be shown (only once per session)
      const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
      if (!hasSeenWelcome) {
        setShowWelcomeModal(true);
        localStorage.setItem('hasSeenWelcome', 'true');
      }
    }
  }, [session]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/analytics');
      if (!response.ok) {
        // Try to log the response if not ok
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          // It's likely an error page
          const text = await response.text();
          console.error('Unexpected HTML from API:', text.slice(0, 200)); // Log sample
          throw new Error('Server returned an unexpected HTML page (check backend route or API errors).');
        } else {
          // Try to parse the error body if not HTML
          let errorMsg = 'Failed to fetch analytics data';
          try {
            const errJson = await response.json();
            errorMsg = errJson.error || errorMsg;
          } catch { /* ignore error parsing */ }
          throw new Error(errorMsg);
        }
      }
      const data = await response.json();
      setAnalyticsData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    // Reset welcome modal for next login
    localStorage.removeItem('hasSeenWelcome');
    await signOut({ callbackUrl: '/login' });
  };

  const handleNavClick = (path: string) => {
    router.push(path);
  };

  if (status === 'loading' || loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return null; // Will redirect
  }

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="w-80 bg-white shadow-lg flex flex-col h-screen">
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
              className="w-full text-left px-4 py-3 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition"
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
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h2>
            <p className="text-gray-600 mt-2">Comprehensive overview of your healthcare payment data</p>
          </div>

          {error && (
            <div className="p-4 rounded-md bg-red-100 text-red-800 mb-6">
              Error: {error}
            </div>
          )}

          {analyticsData && (
            <div className="space-y-8">
              <MetricsCards data={analyticsData} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PaymentSummaryChart data={analyticsData.monthlyData} />
                <ProviderPerformanceChart data={analyticsData.providerData} />
              </div>
              <HistoricalTrendsChart data={analyticsData.monthlyData} />

              <div className="bg-white shadow-md rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Top Providers by Amount</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Provider Email
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Amount
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Visits
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {analyticsData.topProviders.map((provider, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {provider.providerEmail}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ${provider.totalAmount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {provider.totalVisits}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Welcome Modal */}
      {showWelcomeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Welcome!</h3>
              <button
                onClick={() => setShowWelcomeModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Welcome, <span className="font-semibold text-blue-700">{session.user?.name || session.user?.email}</span>!
              </p>
              <p className="text-sm text-gray-500 mb-6">
                This is your secure workspace to manage healthcare visits, payments, and provider summaries.
              </p>
              <button
                onClick={() => setShowWelcomeModal(false)}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
