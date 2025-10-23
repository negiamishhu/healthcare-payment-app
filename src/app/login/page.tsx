'use client';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const message = searchParams?.get('message');
    if (message) {
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => setSuccessMessage(message), 0);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await signIn('credentials', {
      redirect: false,
      email,
      password
    });
    if (res?.error) setError('Invalid credentials');
    if (res?.ok) router.replace('/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-2">
      <div className="w-full max-w-sm bg-white border border-gray-200 shadow-lg rounded-lg p-8 sm:p-10 flex flex-col gap-6">
        <div className="flex flex-col items-center">
          <span className="text-xl font-semibold text-slate-700 mb-2 tracking-tight">Healthcare Payment Portal</span>
          <span className="text-sm text-gray-500 mb-2">Sign in to continue</span>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              id="email"
              required
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              id="password"
              required
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-300 focus:border-blue-500 focus:outline-none transition placeholder:text-gray-400 text-base bg-white"
              placeholder="Password"
              autoComplete="current-password"
            />
          </div>
          {error && <div className="text-red-500 text-sm mt-1 text-center">{error}</div>}
          {successMessage && <div className="text-green-600 text-sm mt-1 text-center">{successMessage}</div>}
          <button
            type="submit"
            className="w-full py-2 mt-2 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium text-base transition"
          >
            Sign In
          </button>
        </form>
        
        <div className="text-center">
          <p className="text-sm text-gray-600">
            New here? Start by{' '}
            <Link href="/signup" className="text-blue-600 hover:text-blue-800 font-medium">
              signing up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
