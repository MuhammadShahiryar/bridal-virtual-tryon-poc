import { beforeEach, describe, expect, it, vi } from 'vitest';
import { people } from '@/lib/catalog';
const fs = vi.hoisted(() => ({ open: vi.fn(), realpath: vi.fn(), read: vi.fn(), stat: vi.fn(), close: vi.fn() }));
vi.mock('node:fs/promises', () => ({ open: fs.open, realpath: fs.realpath }));
import { assetReadiness, detectMime, loadDemoImage, MAX_IMAGE_BYTES, resolveCatalogPath } from '@/lib/assets/load-demo-image';
beforeEach(() => {
  fs.realpath.mockImplementation(async value => value);
  fs.stat.mockResolvedValue({ size: 4, isFile: () => true });
  fs.read.mockImplementation(async (buffer: Buffer, offset: number, length: number, position: number) => ({ bytesRead: Buffer.from([255, 216, 255, 0]).copy(buffer, offset, position, position + length) }));
  fs.open.mockResolvedValue({ stat: fs.stat, read: fs.read, close: fs.close });
  fs.close.mockResolvedValue(undefined);
});
describe('allowlisted image loader', () => {
  it('loads a known JPEG as a data URI', async () => { expect(await loadDemoImage(people[1])).toBe('data:image/jpeg;base64,/9j/AA=='); expect(fs.close).toHaveBeenCalled(); });
  it('loads the PNG full-body slot with its correct MIME type', async () => {
    const png = Buffer.from([137,80,78,71,13,10,26,10]);
    fs.stat.mockResolvedValue({ size: png.length, isFile: () => true });
    fs.read.mockImplementation(async (buffer: Buffer, offset: number, length: number, position: number) => ({ bytesRead: png.copy(buffer, offset, position, position + length) }));
    expect(await loadDemoImage(people[0])).toBe(`data:image/png;base64,${png.toString('base64')}`);
  });
  it('rejects arbitrary records and traversal', () => {
    expect(() => resolveCatalogPath({ ...people[1], imagePath: '/demo/people/../../.env.local' })).toThrow();
    expect(() => resolveCatalogPath({ ...people[1], id: 'unknown' })).toThrow();
  });
  it('rejects a symlink escape', async () => { fs.realpath.mockResolvedValueOnce('/root/public/demo').mockResolvedValueOnce('/etc/passwd'); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'INVALID_ASSET' }); expect(fs.open).not.toHaveBeenCalled(); });
  it('returns controlled missing error', async () => { fs.realpath.mockRejectedValue({ code: 'ENOENT' }); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'ASSET_MISSING' }); });
  it('rejects oversized files without reading', async () => { fs.stat.mockResolvedValue({ size: MAX_IMAGE_BYTES + 1, isFile: () => true }); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'ASSET_TOO_LARGE' }); expect(fs.read).not.toHaveBeenCalled(); expect(fs.close).toHaveBeenCalled(); });
  it('rejects directories', async () => { fs.stat.mockResolvedValue({ size: 4, isFile: () => false }); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'INVALID_ASSET' }); });
  it('rejects unsupported bytes', async () => { fs.read.mockImplementation(async (buffer: Buffer) => { buffer.set([1, 2, 3, 4]); return { bytesRead: 4 }; }); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'UNSUPPORTED_IMAGE' }); });
  it('rejects mismatched MIME', async () => { fs.stat.mockResolvedValue({ size: 8, isFile: () => true }); fs.read.mockImplementation(async (buffer: Buffer) => { buffer.set([137,80,78,71,13,10,26,10]); return { bytesRead: 8 }; }); await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'UNSUPPORTED_IMAGE' }); });
  it('recognizes PNG and WebP signatures', () => { expect(detectMime(Buffer.from([137,80,78,71,13,10,26,10]))).toBe('image/png'); expect(detectMime(Buffer.from('RIFF0000WEBP'))).toBe('image/webp'); });
  it('checks readiness with at most 12 bytes per image, even for large samples', async () => {
    fs.stat.mockResolvedValue({ size: MAX_IMAGE_BYTES, mtimeMs: 1, isFile: () => true });
    fs.read.mockImplementation(async (buffer: Buffer, offset: number, length: number) => { buffer.set([255,216,255], offset); return { bytesRead: length }; });
    fs.open.mockImplementation(async (filePath: string) => ({ stat: fs.stat, close: fs.close, read: async (buffer: Buffer, offset: number, length: number, position: number) => {
      const result = await fs.read(buffer, offset, length, position);
      if (filePath.endsWith('.png')) buffer.set([137,80,78,71,13,10,26,10], offset);
      return result;
    } }));
    const readiness = await assetReadiness();
    expect(Object.values(readiness).every(asset => asset.available)).toBe(true);
    expect(fs.read.mock.calls).toHaveLength(8);
    expect(fs.read.mock.calls.every(([buffer]) => buffer.length <= 12)).toBe(true);
  });
  it('handles short filesystem reads without rejecting a valid image', async () => {
    fs.read.mockImplementation(async (buffer: Buffer, offset: number, length: number, position: number) => ({ bytesRead: Buffer.from([255,216,255,0]).copy(buffer, offset, position, position + Math.min(length, 2)) }));
    expect(await loadDemoImage(people[1])).toBe('data:image/jpeg;base64,/9j/AA==');
    expect(fs.read).toHaveBeenCalledTimes(2);
  });
  it('rejects files truncated or changed during a read', async () => {
    fs.read.mockResolvedValue({ bytesRead: 0 });
    await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'INVALID_ASSET' });
    fs.read.mockImplementation(async (buffer: Buffer) => { buffer.set([255,216,255,0]); return { bytesRead: 4 }; });
    fs.stat.mockResolvedValueOnce({ size: 4, mtimeMs: 1, isFile: () => true }).mockResolvedValueOnce({ size: 4, mtimeMs: 2, isFile: () => true });
    await expect(loadDemoImage(people[1])).rejects.toMatchObject({ code: 'INVALID_ASSET' });
  });
});
