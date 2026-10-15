import { afterEach, expect, it, vi } from 'vitest';
import { people, dresses, previewMode } from '@/lib/catalog';
import { fashnProvider } from '@/lib/ai/fashn-provider';

// Exercise the installed SDK's real request serialization. Only local image reads
// and the transport are replaced. No live credentials or network are used.
vi.mock('@/lib/assets/load-demo-image', () => ({ loadDemoImage: async () => 'data:image/jpeg;base64,dGVzdA==' }));
afterEach(() => vi.restoreAllMocks());
it.each([people[0], people[2]])('serializes documented inputs through the installed SDK for $photoType', async person => {
  vi.stubEnv('FASHN_API_KEY', 'transport-test-only');
  const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ id: 'wire-job', error: null }), { headers: { 'content-type': 'application/json' } }));
  const response = await fashnProvider.submit({ person, dress: dresses[2], mode: previewMode(person) });
  expect(response.predictionId).toBe('wire-job');
  expect(fetcher).toHaveBeenCalledTimes(1);
  const [url, options] = fetcher.mock.calls[0];
  expect(String(url)).toBe('https://api.fashn.ai/v1/run');
  const body = JSON.parse(String(options?.body));
  expect(body.inputs).toMatchObject({ generation_mode: 'fast', resolution: '1k', num_images: 1 });
  if (person.photoType === 'portrait') {
    expect(body).toMatchObject({ model_name: 'product-to-model', inputs: { face_reference: 'data:image/jpeg;base64,dGVzdA==', face_reference_mode: 'match_reference', aspect_ratio: '3:4' } });
    expect(body.inputs.model_image).toBeUndefined();
  } else expect(body).toMatchObject({ model_name: 'tryon-max', inputs: { model_image: 'data:image/jpeg;base64,dGVzdA==' } });
});
it('does not retry a rejected submission through the real SDK', async () => {
  vi.stubEnv('FASHN_API_KEY', 'transport-test-only');
  const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ error: 'busy' }), { status: 429, headers: { 'content-type': 'application/json' } }));
  await expect(fashnProvider.submit({ person: people[0], dress: dresses[0], mode: 'virtual-try-on' })).rejects.toMatchObject({ status: 429 });
  expect(fetcher).toHaveBeenCalledTimes(1);
});
