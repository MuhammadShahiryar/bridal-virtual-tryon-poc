// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { POLL_DEADLINE, POLL_INTERVAL, useTryOn } from '@/components/tryon/useTryOn';
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const submitted = { predictionId: 'test-job', mode: 'virtual-try-on', status: 'starting', isMock: true };
function json(body: unknown) { return new Response(JSON.stringify(body)); }
it('prevents duplicate submits and stops after unmount', async () => {
  vi.useFakeTimers();
  const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => String(url) === '/api/try-on' ? json(submitted) : json({ predictionId: 'test-job', status: 'processing', imageUrl: null, error: null, isMock: true }));
  const { result, unmount } = renderHook(() => useTryOn());
  await act(async () => { await Promise.all([result.current.submit('p','d'), result.current.submit('p','d')]); });
  expect(fetcher.mock.calls.filter(([url]) => url === '/api/try-on')).toHaveLength(1);
  expect(fetcher.mock.calls[0][1]?.headers).toMatchObject({ 'X-TryOn-Mode': 'mock' });
  unmount(); await act(async () => { await vi.advanceTimersByTimeAsync(POLL_INTERVAL * 3); });
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it('confirms live mode on the request without contacting a provider', async () => {
  const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ error: { message: 'Configuration unavailable' } }), { status: 500 }));
  const { result } = renderHook(() => useTryOn(false));
  await act(async () => { await result.current.submit('p','d'); });
  expect(fetcher.mock.calls[0][1]?.headers).toMatchObject({ 'X-TryOn-Mode': 'live' });
  expect(result.current.phase).toBe('failed');
});
it('does not consume the status of a different prediction', async () => {
  const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(submitted)).mockResolvedValue(json({ predictionId: 'other-job', status: 'completed', imageUrl: '/demo/placeholders/mock-result.svg', error: null, isMock: true }));
  const { result } = renderHook(() => useTryOn());
  await act(async () => { await result.current.submit('p','d'); });
  expect(result.current.phase).toBe('paused'); expect(result.current.state).toBeNull(); expect(result.current.job?.predictionId).toBe('test-job');
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it('leaves a paused preview without submitting another job or applying its late response', async () => {
  vi.useFakeTimers();
  let resolveStatus!: (value: Response) => void;
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(submitted)).mockImplementation(() => new Promise(resolve => { resolveStatus = resolve; }));
  const { result } = renderHook(() => useTryOn());
  let submission!: Promise<void>;
  await act(async () => { submission = result.current.submit('p','d'); await Promise.resolve(); });
  act(() => result.current.leavePreview());
  await act(async () => { resolveStatus(json({ predictionId: 'test-job', status: 'completed', imageUrl: '/demo/placeholders/mock-result.svg', error: null, isMock: true })); await submission; });
  expect(result.current.phase).toBe('idle'); expect(result.current.job).toBeNull(); expect(result.current.state).toBeNull();
});
it('times out without resubmitting and rechecks the existing prediction', async () => {
  vi.useFakeTimers();
  const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(async url => String(url) === '/api/try-on' ? json(submitted) : json({ predictionId: 'test-job', status: 'processing', imageUrl: null, error: null, isMock: true }));
  const { result } = renderHook(() => useTryOn());
  await act(async () => { await result.current.submit('p','d'); });
  await act(async () => { await vi.advanceTimersByTimeAsync(POLL_DEADLINE + POLL_INTERVAL); });
  expect(result.current.phase).toBe('paused'); expect(result.current.job?.predictionId).toBe('test-job');
  await act(async () => { result.current.retryStatus(); });
  expect(fetcher.mock.calls.filter(([url]) => url === '/api/try-on')).toHaveLength(1);
  expect(result.current.phase).toBe('polling');
});
it('handles repeated non-JSON errors with a bounded pause', async () => {
  vi.useFakeTimers();
  const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(submitted)).mockImplementation(async () => new Response('<html>unavailable</html>', { status: 503 }));
  const { result } = renderHook(() => useTryOn());
  await act(async () => { await result.current.submit('p','d'); await vi.advanceTimersByTimeAsync(100_000); });
  expect(result.current.phase).toBe('paused'); expect(fetcher).toHaveBeenCalledTimes(5);
});
