import { beforeEach, describe, expect, it, vi } from 'vitest';
const sdk = vi.hoisted(() => ({ run: vi.fn(), status: vi.fn(), constructor: vi.fn(), load: vi.fn() }));
vi.mock('fashn', () => ({ default: class { predictions = { run: sdk.run, status: sdk.status }; constructor(options: unknown) { sdk.constructor(options); } } }));
vi.mock('@/lib/assets/load-demo-image', () => ({ loadDemoImage: sdk.load }));
import { people, dresses, previewMode } from '@/lib/catalog';
import { fashnProvider, mapPrediction } from '@/lib/ai/fashn-provider';
import { getFashnClient } from '@/lib/ai/fashn-client';
import { getProvider } from '@/lib/ai/service';
import { mockProvider } from '@/lib/ai/mock-provider';
import { AppError, safeError } from '@/lib/errors';
beforeEach(() => { sdk.run.mockResolvedValue({ id: 'provider-job-01', error: null }); sdk.load.mockImplementation(async item => `data:image/jpeg;base64,${item.id}`); });
describe('FASHN workflows with mocked SDK only', () => {
  for (const person of people) for (const dress of dresses) it(`${person.id} + ${dress.id} routes correctly`, async () => {
    vi.stubEnv('FASHN_API_KEY', 'test-only-not-a-real-key');
    await fashnProvider.submit({ person, dress, mode: previewMode(person) });
    const request = sdk.run.mock.calls[0][0];
    expect(request.inputs).toMatchObject({ generation_mode: 'fast', resolution: '1k', num_images: 1, output_format: 'png', product_image: `data:image/jpeg;base64,${dress.id}` });
    if (person.photoType === 'full-body') { expect(request.model_name).toBe('tryon-max'); expect(request.inputs.model_image).toContain(person.id); expect(request.inputs.face_reference).toBeUndefined(); }
    else { expect(request.model_name).toBe('product-to-model'); expect(request.inputs).toMatchObject({ face_reference_mode: 'match_reference', aspect_ratio: '3:4' }); expect(request.inputs.face_reference).toContain(person.id); expect(request.inputs.model_image).toBeUndefined(); expect(request.inputs.prompt).toContain(dress.category === 'western' ? 'Western' : 'dupatta'); }
    expect(sdk.constructor).toHaveBeenCalledWith(expect.objectContaining({ maxRetries: 0 }));
  });
  it('does not instantiate SDK without a key', () => { vi.stubEnv('FASHN_API_KEY', ''); expect(() => getFashnClient()).toThrow('FASHN_API_KEY'); expect(sdk.constructor).not.toHaveBeenCalled(); });
  it('never submits when an asset is missing', async () => { vi.stubEnv('FASHN_API_KEY', 'test-key'); sdk.load.mockRejectedValueOnce(new AppError('ASSET_MISSING', 'Missing')); await expect(fashnProvider.submit({ person: people[0], dress: dresses[0], mode: 'virtual-try-on' })).rejects.toMatchObject({ code: 'ASSET_MISSING' }); expect(sdk.run).not.toHaveBeenCalled(); });
  it('rejects invalid provider submission', async () => { vi.stubEnv('FASHN_API_KEY', 'test-key'); sdk.run.mockResolvedValue({ error: 'sensitive upstream details' }); await expect(fashnProvider.submit({ person: people[0], dress: dresses[0], mode: 'virtual-try-on' })).rejects.toMatchObject({ code: 'UPSTREAM_ERROR' }); });
  it.each(['starting', 'in_queue', 'processing', 'failed', 'canceled', 'time_out'])('maps %s safely', status => { const state = mapPrediction({ status }); expect(state.status).toBe(status); expect(state.imageUrl).toBeNull(); });
  it('maps unknown states to terminal failure', () => expect(mapPrediction({ status: 'unknown' }).status).toBe('failed'));
  it('accepts valid completed output', () => expect(mapPrediction({ status: 'completed', output: ['https://cdn.fashn.ai/result.png'] })).toMatchObject({ status: 'completed' }));
  it('calls SDK status separately with the existing prediction ID', async () => { vi.stubEnv('FASHN_API_KEY', 'test-only'); sdk.status.mockResolvedValue({ id: 'existing-job', status: 'processing', error: null }); expect(await fashnProvider.status('existing-job')).toMatchObject({ status: 'processing' }); expect(sdk.status).toHaveBeenCalledWith('existing-job'); expect(sdk.run).not.toHaveBeenCalled(); });
  it('rejects upstream status for a different prediction', async () => { vi.stubEnv('FASHN_API_KEY', 'test-only'); sdk.status.mockResolvedValue({ id: 'other-job', status: 'completed', output: ['https://cdn.fashn.ai/result.png'], error: null }); await expect(fashnProvider.status('existing-job')).rejects.toMatchObject({ code: 'UPSTREAM_ERROR' }); });
  it.each([[], ['https://evil.test/x'], undefined])('rejects missing or untrusted output %j', output => expect(() => mapPrediction({ status: 'completed', output })).toThrow());
  it('does not expose moderation or runtime payloads', () => expect(mapPrediction({ status: 'failed', error: { message: 'secret base64' } })).not.toEqual(expect.objectContaining({ error: expect.stringContaining('base64') })));
  it.each([[401, 'PROVIDER_AUTH_ERROR'], [402, 'INSUFFICIENT_CREDITS'], [429, 'RATE_LIMITED'], [500, 'PROVIDER_UNAVAILABLE']])('maps provider HTTP %i', (status, code) => expect(safeError({ status, message: 'secret' })).toMatchObject({ code }));
});
describe('safe provider configuration and stateless mocks', () => {
  it('defaults to mock without creating SDK', () => { vi.stubEnv('TRYON_PROVIDER_MODE', ''); expect(getProvider()).toBe(mockProvider); expect(sdk.constructor).not.toHaveBeenCalled(); });
  it('rejects invalid mode', () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'oops'); expect(getProvider).toThrow(); });
  it('fails live mode without key', () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'live'); vi.stubEnv('FASHN_API_KEY', ''); expect(getProvider).toThrow('FASHN_API_KEY'); expect(sdk.run).not.toHaveBeenCalled(); });
  it('requires signing secret and platform protection', () => { vi.stubEnv('TRYON_PROVIDER_MODE', 'live'); vi.stubEnv('FASHN_API_KEY', 'fake'); vi.stubEnv('DEMO_SESSION_SECRET', ''); expect(getProvider).toThrow('DEMO_SESSION_SECRET'); vi.stubEnv('DEMO_SESSION_SECRET', 'x'.repeat(32)); vi.stubEnv('NODE_ENV', 'production'); vi.stubEnv('DEMO_DEPLOYMENT_PROTECTED', 'false'); expect(getProvider).toThrow('protection'); });
  it('derives all mock states from the ID and clock without SDK', async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-10-15T00:00:00Z'));
    const input = { person: people[0], dress: dresses[0], mode: previewMode(people[0]) };
    const job = await mockProvider.submit(input); expect(await mockProvider.submit(input)).toEqual(job);
    for (const [elapsed, status] of [[0, 'starting'], [1500, 'in_queue'], [4000, 'processing'], [7000, 'completed']] as const) { vi.setSystemTime(new Date('2026-10-15T00:00:00Z').getTime() + elapsed); expect((await mockProvider.status(job.predictionId)).status).toBe(status); }
    expect(sdk.run).not.toHaveBeenCalled(); expect(sdk.constructor).not.toHaveBeenCalled();
  });
});
