/**
 * @file src/lib/startup/validate-env.ts
 * Validates all required environment variables on server startup.
 * Throws explicit, descriptive errors to prevent misconfigured silent deployment failures.
 */

export function validateEnv(): void {
  const requiredVars = [
    { name: 'GEMINI_API_KEY', check: (v: string | undefined) => !!v && v.trim().length > 0 },
    { name: 'NEXT_PUBLIC_SUPABASE_URL', check: (v: string | undefined) => !!v && v.startsWith('https://') },
    { name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', check: (v: string | undefined) => !!v && v.trim().length > 0 },
    { name: 'SUPABASE_SERVICE_ROLE_KEY', check: (v: string | undefined) => !!v && v.trim().length > 0 },
    { name: 'NEXT_PUBLIC_APP_URL', check: (v: string | undefined) => !!v && v.trim().length > 0 },
  ];

  for (const item of requiredVars) {
    const val = process.env[item.name];
    if (!item.check(val)) {
      throw new Error(`Missing required environment variable: ${item.name}`);
    }
  }
}
