'use server';

/**
 * @file src/app/(auth)/actions.ts
 * Server Actions for authentication (sign-in, sign-up, sign-out).
 *
 * All actions return an ActionResult so the client can render inline
 * error messages without navigating away. Redirects happen via Next.js
 * `redirect()` on success — this throws a control-flow exception and
 * must not be wrapped in try/catch.
 */

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/supabase/server';

// ---------------------------------------------------------------------------
// Shared result type
// ---------------------------------------------------------------------------

export interface ActionResult {
  /** Field-level errors keyed by field name, or a top-level `root` key. */
  errors: Record<string, string[]>;
}

const OK: ActionResult = { errors: {} };

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const signupSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be 72 characters or fewer'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ---------------------------------------------------------------------------
// Sign-in action
// ---------------------------------------------------------------------------

/**
 * Attempts to sign the user in with email + password.
 * On success, redirects to /dashboard (or `redirectTo` query param).
 * On failure, returns `ActionResult` with inline error messages.
 */
export async function signInAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      errors: {
        root: [
          error.message === 'Invalid login credentials'
            ? 'Incorrect email or password.'
            : error.message,
        ],
      },
    };
  }

  const redirectTo = (formData.get('redirectTo') as string) || '/dashboard';
  redirect(redirectTo);

  return OK; // unreachable — satisfies TypeScript
}

// ---------------------------------------------------------------------------
// Sign-up action
// ---------------------------------------------------------------------------

/**
 * Creates a new Supabase auth user.
 * On success, the user is also signed in and redirected to /dashboard.
 * On failure, returns `ActionResult` with inline error messages.
 */
export async function signUpAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.name,
      },
    },
  });

  if (error) {
    return {
      errors: {
        root: [
          error.message.includes('already registered')
            ? 'An account with this email already exists.'
            : error.message,
        ],
      },
    };
  }

  redirect('/dashboard');
  return OK;
}

// ---------------------------------------------------------------------------
// Sign-out action
// ---------------------------------------------------------------------------

/**
 * Signs the user out and redirects to /login.
 * Intended to be called from a form with method="POST".
 */
export async function signOutAction(): Promise<never> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect('/login');
}
