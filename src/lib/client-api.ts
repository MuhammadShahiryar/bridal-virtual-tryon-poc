import { z } from 'zod';
export class ClientApiError extends Error { constructor(message: string, public status = 0) { super(message); } }
export async function readApi<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try { body = await response.json(); } catch { throw new ClientApiError('The server returned an unreadable response. Your session may have expired.', response.status); }
  if (!response.ok) {
    const parsed = z.object({ error: z.object({ message: z.string() }) }).safeParse(body);
    throw new ClientApiError(parsed.success ? parsed.data.error.message : 'The request could not be completed. Please check your session.', response.status);
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ClientApiError('The server returned an unexpected response.', response.status);
  return result.data;
}
