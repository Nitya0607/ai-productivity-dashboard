'use client';

/**
 * @file src/app/(auth)/signup/SignupForm.tsx
 * Client Component — owns the useActionState hook for the sign-up flow.
 */

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signUpAction, type ActionResult } from '../actions';
import { AuthFormField } from '../_components/AuthFormField';

const INITIAL: ActionResult = { errors: {} };

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function SignupForm() {
  const [state, action, isPending] = useActionState(signUpAction, INITIAL);
  const [termsChecked, setTermsChecked] = useState(false);
  const [aiConsentChecked, setAiConsentChecked] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!termsChecked || !aiConsentChecked) {
      e.preventDefault();
      setShowErrors(true);
    }
  };

  return (
    <form action={action} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {/* Root-level error */}
      {state.errors.root && state.errors.root.length > 0 && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400"
        >
          {state.errors.root[0]}
        </p>
      )}

      <AuthFormField
        id="signup-name"
        name="name"
        label="Full name"
        type="text"
        autoComplete="name"
        placeholder="Jane Smith"
        required
        errors={state.errors.name}
      />

      <AuthFormField
        id="signup-email"
        name="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        errors={state.errors.email}
      />

      <div className="flex flex-col gap-1.5">
        <AuthFormField
          id="signup-password"
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          required
          errors={state.errors.password}
        />
        {/* Inline password requirements — always visible, not an error */}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Must be at least 8 characters.
        </p>
      </div>

      <AuthFormField
        id="signup-confirm-password"
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        required
        errors={state.errors.confirmPassword}
      />

      {/* Required Legal Checkbox 1 */}
      <div className="flex flex-col gap-1.5 mt-2">
        <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={termsChecked}
            onChange={(e) => setTermsChecked(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded-[4px] border-slate-200 text-indigo-500 focus:ring-indigo-500 shrink-0"
            aria-required="true"
          />
          <span>
            I agree to the{' '}
            <Link href="/terms" target="_blank" className="text-indigo-600 dark:text-indigo-450 hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" target="_blank" className="text-indigo-600 dark:text-indigo-450 hover:underline">
              Privacy Policy
            </Link>
          </span>
        </label>
        {showErrors && !termsChecked && (
          <p className="text-xs text-red-600 font-medium">Please accept to continue</p>
        )}
      </div>

      {/* Required Legal Checkbox 2 */}
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={aiConsentChecked}
            onChange={(e) => setAiConsentChecked(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded-[4px] border-slate-200 text-indigo-500 focus:ring-indigo-500 shrink-0"
            aria-required="true"
          />
          <span>
            I understand my journal and task data may be sent to Google Gemini API for{' '}
            <Link href="/ai-disclosure" target="_blank" className="text-indigo-650 dark:text-indigo-450 hover:underline">
              AI features
            </Link>
          </span>
        </label>
        {showErrors && !aiConsentChecked && (
          <p className="text-xs text-red-600 font-medium">Please accept to continue</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className={[
          'flex items-center justify-center gap-2',
          'rounded-md bg-indigo-500 px-4 py-2.5',
          'text-sm font-semibold text-white',
          'transition-colors hover:bg-indigo-600',
          'disabled:cursor-not-allowed disabled:opacity-60',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 focus-visible:outline-offset-2',
        ].join(' ')}
      >
        {isPending && <Spinner />}
        {isPending ? 'Creating account…' : 'Create account'}
      </button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
