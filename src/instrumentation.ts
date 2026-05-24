/**
 * @file src/instrumentation.ts
 * Next.js standard startup instrumentation hook.
 * Invokes our environment configuration assertions on server bootstrap.
 */

export async function register() {
  // Only execute validation checks inside the Node.js server runtime
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { validateEnv } = await import('@/lib/startup/validate-env');
    validateEnv();
  }
}
