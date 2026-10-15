import 'server-only';
import { fashnProvider } from './fashn-provider';
import { mockProvider } from './mock-provider';
import { AppError } from '@/lib/errors';
export function providerMode(): 'mock' | 'live' {
  const mode = process.env.TRYON_PROVIDER_MODE || 'mock';
  if (mode !== 'mock' && mode !== 'live') throw new AppError('CONFIGURATION_ERROR', 'TRYON_PROVIDER_MODE must be mock or live.', 500);
  return mode;
}
export function liveConfigurationError(): string | undefined {
  if (!process.env.FASHN_API_KEY?.trim()) return 'Live generation requires FASHN_API_KEY. Configure it privately or switch to mock mode.';
  if (!process.env.DEMO_SESSION_SECRET || process.env.DEMO_SESSION_SECRET.length < 32) return 'Live mode requires DEMO_SESSION_SECRET with at least 32 characters.';
  if (process.env.NODE_ENV === 'production' && process.env.DEMO_DEPLOYMENT_PROTECTED !== 'true') return 'Live production mode requires verified platform deployment protection and DEMO_DEPLOYMENT_PROTECTED=true.';
}
export function getProvider() {
  if (providerMode() === 'mock') return mockProvider;
  const message = liveConfigurationError();
  if (message) throw new AppError('CONFIGURATION_ERROR', message, 500);
  return fashnProvider;
}
