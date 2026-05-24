/**
 * Root layout for the AI Productivity Dashboard.
 *
 * Loads Geist Sans and Geist Mono via next/font/google (self-hosted, zero
 * layout shift) and exposes them as CSS custom properties consumed by
 * the @theme tokens in globals.css.
 */

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

// ---------------------------------------------------------------------------
// Font loading
// ---------------------------------------------------------------------------

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: {
    default: 'AI Productivity Dashboard',
    template: '%s · AI Productivity Dashboard',
  },
  description:
    'A personal productivity dashboard powered by Google Gemini AI. ' +
    'Manage tasks, build habits, journal daily, and receive AI-generated insights.',
  keywords: ['productivity', 'AI', 'tasks', 'habits', 'journal', 'Gemini'],
  authors: [{ name: 'AI Productivity Dashboard' }],
  robots: { index: false, follow: false }, // Private app — keep out of search engines
};

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
