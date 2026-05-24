/**
 * @file src/app/(auth)/signup/page.tsx
 * Sign-up page — Server Component shell that renders the client SignupForm.
 */

import type { Metadata } from 'next';
import { SignupForm } from './SignupForm';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create your free AI Productivity Dashboard account.',
};

export default function SignupPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-4 dark:bg-slate-950">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="rounded-xl border border-slate-200 bg-white px-8 py-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Start tracking tasks, habits, and daily reflections.
            </p>
          </div>

          {/* Form (Client Component) */}
          <SignupForm />
        </div>
      </div>
    </main>
  );
}
