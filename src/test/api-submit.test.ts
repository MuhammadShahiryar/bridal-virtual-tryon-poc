import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
const sdk = vi.hoisted(() => ({ run: vi.fn(), status: vi.fn(), load: vi.fn() }));
vi.mock('fashn', () => ({ default: class { predictions = sdk; } }));
vi.mock('@/lib/assets/load-demo-image', () => ({ loadDemoImage: sdk.load }));
import { AppError } from '@/lib/errors';
import { POST } from '@/app/api/try-on/route';
function request(body: unknown, headers: Record<string,string> = {}) { return new NextRequest('http://localhost:3000/api/try-on', { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json', 'x-tryon-mode': 'mock', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }); }
const pair = { personId: 'person-full-01', dressId: 'dress-western-01' };
beforeEach(() => { vi.stubEnv('TRYON_PROVIDER_MODE', 'mock'); sdk.load.mockRejectedValue(new AppError('ASSET_MISSING', 'The selected sample photograph has not been added yet.', 404)); });
describe('POST /api/try-on', () => {
  it('submits a no-charge mock without images and attaches an HttpOnly ticket', async () => { const response = await POST(request(pair)); expect(response.status).toBe(202); expect(await response.json()).toMatchObject({ isMock: true, mode: 'virtual-try-on' }); expect(response.headers.get('set-cookie')).toContain('HttpOnly'); expect(response.headers.get('cache-control')).toContain('no-store'); expect(sdk.run).not.toHaveBeenCalled(); });
  it('routes portrait mode from server catalog', async () => { const response = await POST(request({ ...pair, personId: 'person-portrait-01' })); expect(await response.json()).toMatchObject({ mode: 'bridal-look-preview', isMock: true }); });
  it.each([{}, { ...pair, model_name: 'tryon-max' }, { personId: false, dressId: 'x' }, '{bad json'])('rejects malformed input %j', async body => { expect((await POST(request(body))).status).toBe(400); expect(sdk.run).not.toHaveBeenCalled(); });
  it('rejects unknown IDs', async () => expect((await POST(request({ ...pair, personId: '../../.env' }))).status).toBe(404));
  it('rejects cross-origin and missing-origin submits', async () => { expect((await POST(request(pair, { origin: 'https://evil.test' }))).status).toBe(403); expect((await POST(request(pair, { origin: '' }))).status).toBe(403); });
  it.each(['127.0.0.1:3000', '192.168.1.20:3000', 'demo.example.com'])('accepts same-origin pages served from %s', async host => { expect((await POST(request(pair, { host, origin: `http://${host}`, 'sec-fetch-site': 'same-origin' }))).status).toBe(202); });
  it.each<Record<string, string>>([{ host: '127.0.0.1:3000', origin: 'http://127.0.0.1:4000' }, { host: 'demo.example.com', origin: 'https://evil.example' }, { origin: 'null' }, { 'sec-fetch-site': 'same-site' }, { 'sec-fetch-site': 'cross-site' }])('rejects foreign request context %j', async headers => { expect((await POST(request(pair, headers))).status).toBe(403); });
  it('rejects wrong content type and large actual body', async () => { expect((await POST(request(pair, { 'content-type': 'text/plain' }))).status).toBe(415); expect((await POST(request('x'.repeat(1025)))).status).toBe(413); });
  it('returns clear missing-key live error', async () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'live'); vi.stubEnv('FASHN_API_KEY', ''); const response = await POST(request(pair, { 'x-tryon-mode': 'live' })); expect(response.status).toBe(500); expect(await response.json()).toMatchObject({ error: { code: 'CONFIGURATION_ERROR' } }); expect(sdk.run).not.toHaveBeenCalled(); });
  it('rejects missing live assets without sending a paid request', async () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'live'); vi.stubEnv('FASHN_API_KEY', 'test-only'); vi.stubEnv('DEMO_SESSION_SECRET', 'x'.repeat(32)); const response = await POST(request(pair, { 'x-tryon-mode': 'live' })); expect(response.status).toBe(404); expect(await response.json()).toMatchObject({ error: { code: 'ASSET_MISSING' } }); expect(sdk.run).not.toHaveBeenCalled(); });
  it.each(['', 'live'])('rejects absent or mismatched mock UI mode %s', async mode => { const response = await POST(request(pair, { 'x-tryon-mode': mode })); expect(response.status).toBe(409); expect(await response.json()).toMatchObject({ error: { code: 'MODE_CHANGED' } }); expect(sdk.run).not.toHaveBeenCalled(); });
  it('never charges a stale mock page after the server switches to live', async () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'live'); vi.stubEnv('FASHN_API_KEY', 'test-only'); vi.stubEnv('DEMO_SESSION_SECRET', 'x'.repeat(32)); const response = await POST(request(pair)); expect(response.status).toBe(409); expect(sdk.load).not.toHaveBeenCalled(); expect(sdk.run).not.toHaveBeenCalled(); });
});
