import { NextResponse } from 'next/server';

/**
 * Public, unauthenticated status checking endpoint.
 * Returns simple system health metrics without exposing database connections or variables.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
