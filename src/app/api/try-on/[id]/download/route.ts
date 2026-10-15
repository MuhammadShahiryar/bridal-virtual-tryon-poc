import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { apiError, privateHeaders } from '@/lib/api-response';
import { requireJobTicket } from '@/lib/security/request-guard';
import { trustedProviderUrl } from '@/lib/security/provider-url';
import { getProvider, providerMode } from '@/lib/ai/service';
import { AppError } from '@/lib/errors';
export const runtime = 'nodejs';
// Status can consume 25 seconds before the 15-second image transfer begins.
export const maxDuration = 60;
const MAX_RESULT = 20 * 1024 * 1024;
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    if (request.nextUrl.search) throw new AppError('INVALID_REQUEST', 'Download does not accept URL parameters.');
    const { id } = await context.params;
    const { isMock } = requireJobTicket(request, id);
    if (isMock !== (providerMode() === 'mock')) throw new AppError('MODE_CHANGED', 'The provider mode changed.', 409);
    const state = await getProvider().status(id);
    if (state.status !== 'completed') throw new AppError('NOT_READY', 'This result is not ready to download.', 409);
    if (isMock) {
      const svg = await readFile(path.join(process.cwd(), 'public/demo/placeholders/mock-result.svg'));
      return new NextResponse(svg, { headers: { ...privateHeaders, 'Content-Type': 'image/svg+xml', 'Content-Disposition': 'attachment; filename="bridal-mock-preview.svg"', 'Content-Security-Policy': "default-src 'none'; sandbox" } });
    }
    const upstream = await fetch(trustedProviderUrl(state.imageUrl), { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15_000) });
    if (!upstream.ok || !upstream.body) {
      await upstream.body?.cancel();
      if ([403, 404, 410].includes(upstream.status)) throw new AppError('RESULT_EXPIRED', 'The result is unavailable or expired. Open the original link or request a new look.', 410);
      if (upstream.status === 429) throw new AppError('RATE_LIMITED', 'The image service is busy. Wait a moment before downloading again.', 429);
      throw new AppError('PROVIDER_UNAVAILABLE', 'The image service is temporarily unavailable. Try downloading the existing result again later.', 503);
    }
    const mime = upstream.headers.get('content-type')?.split(';')[0];
    if (mime !== 'image/png' && mime !== 'image/jpeg' && mime !== 'image/webp') { await upstream.body.cancel(); throw new AppError('UNSAFE_OUTPUT', 'The result is not a supported image.', 502); }
    if (Number(upstream.headers.get('content-length')) > MAX_RESULT) { await upstream.body.cancel(); throw new AppError('RESULT_TOO_LARGE', 'Open the full-size link to save this larger image.', 413); }
    const reader = upstream.body.getReader();
    let size = 0;
    // Buffer a bounded image before sending headers so overflow and expiration have actionable errors.
    const chunks: Uint8Array[] = [];
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_RESULT) { await reader.cancel(); throw new AppError('RESULT_TOO_LARGE', 'Open the full-size link to save this larger image.', 413); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    if (size === 0) throw new AppError('UNSAFE_OUTPUT', 'The image service returned an empty result. Try the full-size link.', 502);
    const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
    return new NextResponse(Buffer.concat(chunks), { headers: { ...privateHeaders, 'Content-Type': mime, 'Content-Disposition': `attachment; filename="bridal-tryon-${id}.${ext}"` } });
  } catch (error) { return apiError(error); }
}
