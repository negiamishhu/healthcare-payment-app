'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Redirect to login page with success message
        router.push('/login?message=Account created successfully! Please sign in.');
      } else {
        setError(data.error || 'Failed to create account');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-2">
      <div className="w-full max-w-sm bg-white border border-gray-200 shadow-lg rounded-lg p-8 sm:p-10 flex flex-col gap-6">
        <div className="flex flex-col items-center">
          <span className="text-xl font-semibold text-slate-700 mb-2 tracking-tight">Healthcare Payment Portal</span>
          <span className="text-sm text-gray-500 mb-2">Create your account</span>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              id="name"
              name="name"
              required
              type="text"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="John Doe"
              autoComplete="name"
            />
          </div>
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              id="email"
              name="email"
              required
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              id="password"
              name="password"
              required
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="Password"
              autoComplete="new-password"
            />
          </div>
          
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              required
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="Confirm Password"
              autoComplete="new-password"
            />
          </div>
          
          {error && <div className="text-red-500 text-sm mt-1 text-center">{error}</div>}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 mt-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-base transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-600 hover:text-blue-800 font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

