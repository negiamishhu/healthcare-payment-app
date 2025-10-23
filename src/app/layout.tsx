import './globals.css';
import { ReactNode } from 'react';
import Providers from '../components/Providers';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-screen bg-gray-50 antialiased h-full w-full">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
