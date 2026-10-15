import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
const provider = vi.hoisted(() => ({ status: vi.fn() }));
vi.mock('@/lib/ai/service', () => ({ getProvider: () => provider, providerMode: () => 'live' }));
import { GET } from '@/app/api/try-on/[id]/download/route';
import { attachJobTicket } from '@/lib/security/request-guard';
const id = 'provider-result-01';
function request(query = '') { const response = NextResponse.json({}); attachJobTicket(response, id, false); return new NextRequest(`http://localhost/api/try-on/${id}/download${query}`, { headers: { cookie: response.cookies.getAll().map(c => `${c.name}=${c.value}`).join('; ') } }); }
const context = { params: Promise.resolve({ id }) };
beforeEach(() => { vi.stubEnv('DEMO_SESSION_SECRET', 'x'.repeat(32)); provider.status.mockResolvedValue({ status: 'completed', imageUrl: 'https://cdn.fashn.ai/output.png', error: null }); });
describe('download proxy', () => {
  it('requires a job ticket', async () => expect((await GET(new NextRequest('http://localhost/download'), context)).status).toBe(401));
  it('rejects user supplied download URL parameters', async () => expect((await GET(request('?url=https://evil.test'), context)).status).toBe(400));
  it('refuses untrusted output without a fetch', async () => { const fetcher = vi.spyOn(globalThis, 'fetch'); provider.status.mockResolvedValue({ status: 'completed', imageUrl: 'http://127.0.0.1/secret' }); expect((await GET(request(), context)).status).toBe(502); expect(fetcher).not.toHaveBeenCalled(); fetcher.mockRestore(); });
  it('downloads a trusted bounded image with redirects disabled', async () => { const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(new Uint8Array([137,80,78,71]), { headers: { 'content-type': 'image/png' } })); const response = await GET(request(), context); expect(response.status).toBe(200); expect(response.headers.get('content-disposition')).toContain('attachment'); expect(fetcher).toHaveBeenCalledWith('https://cdn.fashn.ai/output.png', expect.objectContaining({ redirect: 'error', cache: 'no-store' })); fetcher.mockRestore(); });
  it('handles expired provider output', async () => { const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Gone', { status: 404 })); expect((await GET(request(), context)).status).toBe(410); fetcher.mockRestore(); });
  it('rejects large or unsupported content', async () => { const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('large', { headers: { 'content-type': 'image/png', 'content-length': String(21 * 1024 * 1024) } })); expect((await GET(request(), context)).status).toBe(413); fetcher.mockResolvedValue(new Response('<html>', { headers: { 'content-type': 'text/html' } })); expect((await GET(request(), context)).status).toBe(502); fetcher.mockRestore(); });
  it.each([[429, 429], [500, 503], [503, 503]])('does not confuse temporary HTTP %i errors with expiration', async (upstreamStatus, expected) => { const cancel = vi.fn(); const body = new ReadableStream({ cancel }); const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { status: upstreamStatus })); const response = await GET(request(), context); expect(response.status).toBe(expected); expect(cancel).toHaveBeenCalled(); fetcher.mockRestore(); });
  it('caps streamed data even without a content length and cancels excess data', async () => {
    const cancel = vi.fn(); const chunk = new Uint8Array(10 * 1024 * 1024);
    const body = new ReadableStream({ start(controller) { controller.enqueue(chunk); controller.enqueue(chunk); controller.enqueue(new Uint8Array(1)); }, cancel });
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { headers: { 'content-type': 'image/png' } }));
    expect((await GET(request(), context)).status).toBe(413); expect(cancel).toHaveBeenCalled(); fetcher.mockRestore();
  });
  it('rejects an empty completed image', async () => { const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(new Uint8Array(), { headers: { 'content-type': 'image/png' } })); expect((await GET(request(), context)).status).toBe(502); fetcher.mockRestore(); });
  it('keeps pending jobs from being downloaded', async () => { provider.status.mockResolvedValue({ status: 'processing', imageUrl: null, error: null }); expect((await GET(request(), context)).status).toBe(409); });
});
