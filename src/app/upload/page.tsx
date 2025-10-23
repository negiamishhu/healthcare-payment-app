'use client';
import UploadZone from '../../components/UploadZone';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function UploadPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return; // Still loading
    if (!session) router.push('/login');
  }, [session, status, router]);

  async function handleUpload(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    if (response.ok) {
      let msg = `Uploaded ${data.processed} rows. Success: ${data.successes}, Errors: ${data.errors.length}`;
      if (data.errors.length > 0) {
        msg += `. Errors: ` + data.errors.map((e: { row: number; message: string }) => `Row ${e.row} (${e.message})`).join('; ');
      }
      return { success: true, message: msg };
    } else {
      return { success: false, message: data.error || 'Failed to upload.' };
    }
  }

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
              className="w-full text-left px-4 py-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition border-2 border-blue-200"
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
        <main className="h-full flex items-start justify-center p-8 overflow-auto">
          <div className="w-full max-w-6xl">
            <div className="mb-8 mt-12">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-4xl font-bold text-gray-800">CSV Visit Upload</h1>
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
              <p className="text-lg text-gray-600 ">
                Upload a CSV file with healthcare visit records. We&apos;ll parse and store your data securely.
                The system supports drag-and-drop uploads and provides detailed feedback on processing results.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <UploadZone onUpload={handleUpload} />
            </div>

       
          </div>
        </main>
      </div>
    </div>
  );
}
