import { AppError } from '@/lib/errors';
export function trustedProviderUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 4096) throw new AppError('UNSAFE_OUTPUT', 'The AI service returned an invalid result URL.', 502);
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['cdn.fashn.ai', 'media.fashn.ai'].includes(url.hostname) || url.username || url.password || (url.port && url.port !== '443')) throw new Error();
    return url.href;
  } catch { throw new AppError('UNSAFE_OUTPUT', 'The AI service returned an untrusted result URL.', 502); }
}
