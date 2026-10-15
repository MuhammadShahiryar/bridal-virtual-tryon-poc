import { NextResponse } from 'next/server';
import { safeError } from '@/lib/errors';
export const privateHeaders = { 'Cache-Control': 'no-store, private', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' };
export function apiError(error: unknown) {
  const safe = safeError(error);
  return NextResponse.json({ error: { code: safe.code, message: safe.message } }, { status: safe.status, headers: { ...privateHeaders, ...(safe.status === 429 ? { 'Retry-After': '15' } : {}) } });
}
