// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { dresses, people } from '@/lib/catalog';
import { CatalogImage } from '@/components/ui/CatalogImage';
import { TryOnResult } from '@/components/tryon/TryOnResult';
import { BeforeAfterComparison } from '@/components/tryon/BeforeAfterComparison';
import type { SubmitResponse } from '@/types/tryon';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const job: SubmitResponse = { predictionId: 'live-result', mode: 'bridal-look-preview', status: 'starting', isMock: false };
function result() { return <TryOnResult job={job} state={{ predictionId: job.predictionId, isMock: false, status: 'completed', imageUrl: 'https://cdn.fashn.ai/result.png', error: null }} person={people[2]} dress={dresses[0]} available />; }
function mockBlobUrls() {
  const create = vi.fn(() => 'blob:test-result');
  const revoke = vi.fn();
  vi.stubGlobal('URL', class extends URL { static createObjectURL = create; static revokeObjectURL = revoke; });
  return { create, revoke };
}
describe('result and reference event lifecycle', () => {
  it('tries the newly selected reference after an earlier photo failed', () => {
    const { rerender } = render(<CatalogImage item={people[0]} available />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img')).toHaveAttribute('src', '/demo/placeholders/full-body.svg');
    rerender(<CatalogImage item={people[1]} available />);
    expect(screen.getByRole('img').getAttribute('src')).toContain(encodeURIComponent(people[1].imagePath));
    expect(screen.getByRole('img')).toHaveAttribute('alt', people[1].alt);
  });
  it('handles a missing original in a full-body comparison', () => {
    render(<BeforeAfterComparison before={people[0].imagePath} after="https://cdn.fashn.ai/result.png" />);
    fireEvent.error(screen.getByAltText('Original full-body photograph'));
    expect(screen.getByRole('alert')).toHaveTextContent('could not load');
  });
  it.each([['image/jpeg','jpg'], ['image/webp','webp'], ['image/png','png']])('downloads %s using the matching extension', async (type, extension) => {
    const { create, revoke } = mockBlobUrls();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(new Uint8Array([1,2,3]), { headers: { 'content-type': type } }));
    const clicked: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function(this: HTMLAnchorElement) { clicked.push(this.download); });
    const { unmount } = render(result());
    fireEvent.click(screen.getByRole('button', { name: 'Download result' }));
    await waitFor(() => expect(clicked).toEqual([`bridal-tryon.${extension}`]));
    expect(create).toHaveBeenCalledTimes(1);
    unmount(); expect(revoke).toHaveBeenCalledWith('blob:test-result');
  });
  it('does not save a login HTML page returned with status 200', async () => {
    const { create } = mockBlobUrls();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<html>Sign in</html>', { headers: { 'content-type': 'text/html' } }));
    render(result()); fireEvent.click(screen.getByRole('button', { name: 'Download result' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('not a supported image');
    expect(create).not.toHaveBeenCalled();
  });
  it('aborts on unmount and ignores a late download response', async () => {
    const { create } = mockBlobUrls();
    let resolveDownload!: (response: Response) => void;
    const fetcher = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(resolve => { resolveDownload = resolve; }));
    const { unmount } = render(result());
    const button = screen.getByRole('button', { name: 'Download result' });
    fireEvent.click(button); fireEvent.click(button);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const signal = fetcher.mock.calls[0][1]?.signal;
    unmount(); expect(signal?.aborted).toBe(true);
    await act(async () => { resolveDownload(new Response(new Uint8Array([1]), { headers: { 'content-type': 'image/png' } })); });
    expect(create).not.toHaveBeenCalled();
  });
});
