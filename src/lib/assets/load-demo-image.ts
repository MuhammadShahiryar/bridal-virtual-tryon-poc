import 'server-only';
import { open, realpath } from 'node:fs/promises';
import path from 'node:path';
import { catalog } from '@/lib/catalog';
import { AppError } from '@/lib/errors';
import type { AssetReadiness, CatalogItem } from '@/types/tryon';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export function resolveCatalogPath(item: CatalogItem) {
  const known = catalog.find(entry => entry.id === item.id && entry.imagePath === item.imagePath);
  if (!known || !/^\/demo\/(people|dresses)\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/.test(item.imagePath)) throw new AppError('INVALID_ASSET', 'Only fixed demo catalog images are permitted.');
  const root = path.join(process.cwd(), 'public', 'demo');
  const absolute = path.join(root, item.imagePath.slice('/demo/'.length));
  if (!absolute.startsWith(root + path.sep)) throw new AppError('INVALID_ASSET', 'Invalid demo asset.');
  return { root, absolute };
}
export function detectMime(bytes: Buffer) {
  if (bytes.length >= 3 && bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  throw new AppError('UNSUPPORTED_IMAGE', 'Use a valid JPEG, PNG or WebP photograph.');
}
async function readCatalogImage(item: CatalogItem, includeData: boolean): Promise<string> {
  const { root, absolute } = resolveCatalogPath(item);
  try {
    // Resolve links before reading so an allowlisted name cannot escape public/demo.
    // Next tracing is declared explicitly in next.config.ts for these allowlisted files.
    const [realRoot, realFile] = await Promise.all([realpath(/* turbopackIgnore: true */ root), realpath(/* turbopackIgnore: true */ absolute)]);
    if (!realFile.startsWith(realRoot + path.sep)) throw new AppError('INVALID_ASSET', 'Demo images must remain inside public/demo.');
    const handle = await open(/* turbopackIgnore: true */ realFile, 'r');
    try {
      const stat = await handle.stat();
      if (!stat.isFile()) throw new AppError('INVALID_ASSET', 'The selected asset must be an image file.');
      if (stat.size > MAX_IMAGE_BYTES) throw new AppError('ASSET_TOO_LARGE', 'Demo images must be 10 MiB or smaller.', 413);
      // Rendering the catalog needs only metadata and a signature, not eight full
      // images plus their base64 copies. Read full contents only for live submission.
      const bytes = Buffer.alloc(includeData ? stat.size : Math.min(12, stat.size));
      let bytesRead = 0;
      while (bytesRead < bytes.length) {
        const chunk = await handle.read(bytes, bytesRead, bytes.length - bytesRead, bytesRead);
        if (chunk.bytesRead === 0) break;
        bytesRead += chunk.bytesRead;
      }
      const after = await handle.stat();
      if (bytesRead !== bytes.length || after.size !== stat.size || after.mtimeMs !== stat.mtimeMs) throw new AppError('INVALID_ASSET', 'The image changed while being read. Please try again.');
      const image = bytes;
      const mime = detectMime(image);
      const extension = path.extname(absolute).toLowerCase();
      const expected = extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : '';
      if (expected !== mime) throw new AppError('UNSUPPORTED_IMAGE', 'The image contents do not match its file extension.');
      return includeData ? `data:${mime};base64,${image.toString('base64')}` : '';
    } finally { await handle.close(); }
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') throw new AppError('ASSET_MISSING', 'The selected sample photograph has not been added yet.', 404);
    throw new AppError('INVALID_ASSET', 'The selected sample photograph could not be read.');
  }
}
export function loadDemoImage(item: CatalogItem): Promise<string> { return readCatalogImage(item, true); }
export async function assetReadiness(): Promise<AssetReadiness> {
  return Object.fromEntries(await Promise.all(catalog.map(async item => {
    try { await readCatalogImage(item, false); return [item.id, { available: true }]; }
    catch (error) { return [item.id, { available: false, message: error instanceof AppError ? error.message : 'Image unavailable.' }]; }
  })));
}
