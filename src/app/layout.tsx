import './globals.css';
import { Inter } from 'next/font/google';
import { Providers } from '@/app/providers';
import { ReactNode } from 'react';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'Tebulink - AI-Powered Sugarcane Disease Detection',
  description: 'Detect sugarcane diseases with AI. Tebulink helps farmers identify and manage sugarcane plant diseases quickly and accurately.',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="font-sans bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50 transition-colors duration-200">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
