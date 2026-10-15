import 'server-only';
import type { TryOnProvider } from '@/types/tryon';
import { AppError } from '@/lib/errors';
export const mockProvider: TryOnProvider = {
  async submit(input) { return { predictionId: `mock-${Date.now()}-${input.person.id}-${input.dress.id}`, mode: input.mode }; },
  async status(id) {
    const match = /^mock-(\d{13})-person-(?:full|portrait)-0[12]-dress-(?:western|south-asian)-0[12]$/.exec(id);
    if (!match) throw new AppError('NOT_FOUND', 'Mock prediction not found.', 404);
    const elapsed = Date.now() - Number(match[1]);
    if (elapsed < 1000) return { status: 'starting', imageUrl: null, error: null };
    if (elapsed < 3000) return { status: 'in_queue', imageUrl: null, error: null };
    if (elapsed < 6000) return { status: 'processing', imageUrl: null, error: null };
    return { status: 'completed', imageUrl: '/demo/placeholders/mock-result.svg', error: null };
  },
};
