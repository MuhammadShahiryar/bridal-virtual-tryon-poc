import 'server-only';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { predictionIdSchema } from '@/types/tryon';

const ticketSchema = z.object({ id: predictionIdSchema, isMock: z.boolean(), expires: z.number() });
function secret(isMock: boolean) {
  const configured = process.env.DEMO_SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (!isMock) throw new AppError('CONFIGURATION_ERROR', 'A session signing secret is required for live mode.', 500);
  // Mock tickets carry no real prediction access. Live tickets never use this fallback.
  return 'local-mock-only-non-sensitive-signing-key';
}
const cookieName = (id: string) => `bridal_job_${createHash('sha256').update(id).digest('hex').slice(0, 16)}`;
export const MAX_JOB_TICKETS = 6;
function sign(payload: string, isMock: boolean) { return createHmac('sha256', secret(isMock)).update(payload).digest('base64url'); }
export function attachJobTicket(response: NextResponse, id: string, isMock: boolean, request?: NextRequest) {
  // Repeated demonstrations must not grow Cookie headers until the server rejects
  // every request. Keep a small bounded set; this POC has no user history feature.
  const existing = request?.cookies.getAll().filter(cookie => /^bridal_job_[a-f0-9]{16}$/.test(cookie.name) && cookie.name !== cookieName(id)) ?? [];
  for (const cookie of existing.slice(0, Math.max(0, existing.length - MAX_JOB_TICKETS + 1))) {
    response.cookies.set(cookie.name, '', { path: '/api/try-on', maxAge: 0, httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' });
  }
  const payload = Buffer.from(JSON.stringify({ id, isMock, expires: Date.now() + 3 * 86400_000 })).toString('base64url');
  response.cookies.set(cookieName(id), `${payload}.${sign(payload, isMock)}`, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/try-on', maxAge: 3 * 86400 });
}
export function requireJobTicket(request: NextRequest, id: string): { isMock: boolean } {
  if (!predictionIdSchema.safeParse(id).success) throw new AppError('INVALID_REQUEST', 'Invalid prediction ID.');
  const token = request.cookies.get(cookieName(id))?.value;
  if (!token || token.length > 2048) throw new AppError('UNAUTHORIZED', 'This prediction belongs to a different or expired demo session.', 401);
  try {
    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra) throw new Error();
    const data = ticketSchema.parse(JSON.parse(Buffer.from(payload, 'base64url').toString()));
    const expected = Buffer.from(sign(payload, data.isMock));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual) || data.id !== id || data.expires <= Date.now() || data.isMock !== id.startsWith('mock-')) throw new Error();
    return { isMock: data.isMock };
  } catch { throw new AppError('UNAUTHORIZED', 'The prediction session is invalid or expired.', 401); }
}
export function guardOrigin(request: NextRequest) {
  // Compare with the Host the browser addressed. nextUrl.origin is normalized to the
  // server's own hostname, which rejects legitimate 127.0.0.1, LAN and proxied pages.
  const host = request.headers.get('host') ?? request.nextUrl.host;
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  const originUrl = origin && URL.canParse(origin) ? new URL(origin) : undefined;
  const sameHost = !!originUrl && /^https?:$/.test(originUrl.protocol) && originUrl.host === host.toLowerCase();
  if (!sameHost || (fetchSite && fetchSite !== 'same-origin')) throw new AppError('FORBIDDEN', 'Generation requests must come from this demo page.', 403);
}
export async function readBoundedJson(request: NextRequest) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') throw new AppError('INVALID_REQUEST', 'Use application/json.', 415);
  if (Number(request.headers.get('content-length')) > 1024) throw new AppError('INVALID_REQUEST', 'Request body is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new AppError('INVALID_REQUEST', 'A request body is required.');
  let total = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 1024) { await reader.cancel(); throw new AppError('INVALID_REQUEST', 'Request body is too large.', 413); }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError('INVALID_REQUEST', 'The request must contain valid JSON.');
  } finally { reader.releaseLock(); }
}

// Local best-effort throttling only. A protected deployment must also use platform limits.
const submissions = new Map<string, { count: number; expires: number; pending: boolean }>();
export function beginSubmission(request: NextRequest) {
  const session = request.cookies.get('bridal_session')?.value;
  const sessionId = session && /^[a-f0-9-]{36}$/.test(session) ? session : randomUUID();
  const key = createHash('sha256').update(sessionId).digest('hex');
  const now = Date.now();
  for (const [id, value] of submissions) if (value.expires <= now && !value.pending) submissions.delete(id);
  const entry = submissions.get(key) ?? { count: 0, expires: now + 60_000, pending: false };
  if (entry.pending) throw new AppError('ALREADY_RUNNING', 'A submission is already in progress.', 409);
  if (entry.count >= 5 || submissions.size >= 1000) throw new AppError('RATE_LIMITED', 'Please wait a minute before starting another look.', 429);
  entry.count++;
  entry.pending = true;
  submissions.set(key, entry);
  return { sessionId, release: () => { entry.pending = false; } };
}
