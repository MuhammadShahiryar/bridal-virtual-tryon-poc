import { describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { GET } from '@/app/api/try-on/[id]/route';
import { attachJobTicket, MAX_JOB_TICKETS, requireJobTicket } from '@/lib/security/request-guard';
function authorized(id: string) { const response = NextResponse.json({}); attachJobTicket(response, id, true); const cookie = response.cookies.getAll().map(c => `${c.name}=${c.value}`).join('; '); return new NextRequest(`http://localhost/api/try-on/${id}`, { headers: { cookie } }); }
describe('status and ownership', () => {
  it('refuses arbitrary prediction IDs without a ticket', async () => { const response = await GET(new NextRequest('http://localhost/api/try-on/secret'), { params: Promise.resolve({ id: 'secret' }) }); expect(response.status).toBe(401); });
  it('rejects malformed IDs before provider lookup', async () => { const response = await GET(new NextRequest('http://localhost/api/try-on/x'), { params: Promise.resolve({ id: '../secret' }) }); expect(response.status).toBe(400); });
  it.each([[0, 'starting'], [2000, 'in_queue'], [4000, 'processing'], [7000, 'completed']])('returns mock status at %i ms', async (elapsed, status) => { vi.useFakeTimers(); const issued = new Date('2026-10-15T00:00:00Z').getTime(); vi.setSystemTime(issued); const id = `mock-${issued}-person-full-01-dress-western-01`; const request = authorized(id); vi.setSystemTime(issued + elapsed); const response = await GET(request, { params: Promise.resolve({ id }) }); expect(await response.json()).toMatchObject({ status, isMock: true, predictionId: id }); expect(response.headers.get('cache-control')).toContain('no-store'); });
  it('rejects tampered tickets', async () => { const id = `mock-${Date.now()}-person-full-01-dress-western-01`; const request = authorized(id); const cookie = request.headers.get('cookie')!; const response = await GET(new NextRequest(request.url, { headers: { cookie: cookie.slice(0, -1) + 'X' } }), { params: Promise.resolve({ id }) }); expect(response.status).toBe(401); });
  it('rejects expired tickets', async () => { vi.useFakeTimers(); const id = `mock-${Date.now()}-person-full-01-dress-western-01`; const request = authorized(id); vi.advanceTimersByTime(4 * 86400_000); expect((await GET(request, { params: Promise.resolve({ id }) })).status).toBe(401); });
  it('bounds cookies over repeated generations and retains the newest job', () => {
    const jar = new Map<string,string>();
    let latest = '';
    for (let index = 0; index < 30; index++) {
      latest = `mock-${Date.now() + index}-person-full-01-dress-western-01`;
      const request = new NextRequest('http://localhost/api/try-on', { headers: { cookie: [...jar].map(([name,value]) => `${name}=${value}`).join('; ') } });
      const response = NextResponse.json({});
      attachJobTicket(response, latest, true, request);
      for (const cookie of response.cookies.getAll()) { if (cookie.maxAge === 0) jar.delete(cookie.name); else jar.set(cookie.name, cookie.value); }
      expect(jar.size).toBeLessThanOrEqual(MAX_JOB_TICKETS);
    }
    const cookie = [...jar].map(([name,value]) => `${name}=${value}`).join('; ');
    expect(cookie.length).toBeLessThan(4096);
    expect(requireJobTicket(new NextRequest('http://localhost/api/try-on', { headers: { cookie } }), latest)).toEqual({ isMock: true });
  });
});
