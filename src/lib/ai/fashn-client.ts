import 'server-only';
import Fashn from 'fashn';
import { AppError } from '@/lib/errors';
export function getFashnClient() {
  const apiKey = process.env.FASHN_API_KEY?.trim();
  if (!apiKey) throw new AppError('CONFIGURATION_ERROR', 'Live generation requires FASHN_API_KEY. Ask the operator to configure it or use mock mode.', 500);
  // A retry of a submit request can create a second billable prediction.
  return new Fashn({ apiKey, maxRetries: 0, timeout: 25_000 });
}
