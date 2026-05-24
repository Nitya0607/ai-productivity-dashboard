'use client';

/**
 * @file src/app/(auth)/_components/AuthFormField.tsx
 * Reusable labelled input field with inline error display for auth forms.
 */

import type { InputHTMLAttributes } from 'react';

interface AuthFormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  /** Array of error strings returned from the Server Action. */
  errors?: string[];
}

export function AuthFormField({
  id,
  label,
  errors,
  ...inputProps
}: AuthFormFieldProps) {
  const hasError = errors && errors.length > 0;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hasError ? `${id}-error` : undefined}
        aria-invalid={hasError}
        className={[
          'w-full rounded-md border bg-white px-3 py-2',
          'text-sm text-slate-900 placeholder:text-slate-400',
          'dark:bg-slate-900 dark:text-slate-50 dark:placeholder:text-slate-500',
          'outline-none transition-colors',
          'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
          hasError
            ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
            : 'border-slate-300 dark:border-slate-700',
        ].join(' ')}
        {...inputProps}
      />
      {hasError && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs text-red-600 dark:text-red-400"
        >
          {errors![0]}
        </p>
      )}
    </div>
  );
}
