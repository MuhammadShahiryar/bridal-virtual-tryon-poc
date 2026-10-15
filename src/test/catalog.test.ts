import { describe, expect, it } from 'vitest';
import { catalog, dresses, people, previewMode } from '@/lib/catalog';
import { submitSchema } from '@/types/tryon';
import { trustedProviderUrl } from '@/lib/security/provider-url';
describe('catalog and contracts', () => {
  it('provides eight unique manual slots and two people per workflow', () => {
    expect(catalog).toHaveLength(8); expect(new Set(catalog.map(item => item.id)).size).toBe(8);
    expect(people.filter(item => item.photoType === 'portrait')).toHaveLength(2);
    expect(dresses.filter(item => item.category === 'south-asian')).toHaveLength(2);
    people.forEach(person => expect(previewMode(person)).toBe(person.photoType === 'full-body' ? 'virtual-try-on' : 'bridal-look-preview'));
  });
  it.each([{}, { personId: 'x' }, { personId: 3, dressId: 'x' }, { personId: '', dressId: 'x' }, { personId: 'x', dressId: 'y', model: 'expensive' }, { personId: 'x'.repeat(65), dressId: 'y' }])('rejects malformed or extra input %j', body => expect(submitSchema.safeParse(body).success).toBe(false));
  it.each(['https://cdn.fashn.ai/result.png', 'https://media.fashn.ai/result.png'])('allows official output host %s', url => expect(trustedProviderUrl(url)).toBe(url));
  it.each(['http://cdn.fashn.ai/x', 'https://cdn.fashn.ai.evil.test/x', 'https://evil.test/cdn.fashn.ai', 'https://user:pass@cdn.fashn.ai/x', 'https://cdn.fashn.ai:8443/x', 'http://127.0.0.1/x', 'data:image/png;base64,abc', undefined])('refuses unsafe output %s', url => expect(() => trustedProviderUrl(url)).toThrow());
});
