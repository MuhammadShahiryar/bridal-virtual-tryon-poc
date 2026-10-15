import type { DressItem, PersonItem, PreviewMode } from '@/types/tryon';

export const people: readonly PersonItem[] = [
  { id: 'person-full-01', displayName: 'Full-body · 01', photoType: 'full-body', imagePath: '/demo/people/fullbody-01.png', alt: 'AI-generated fictional adult standing full-length in a shop', sampleNote: 'AI-generated adult' },
  { id: 'person-full-02', displayName: 'Full-body · 02', photoType: 'full-body', imagePath: '/demo/people/fullbody-02.jpg', alt: 'Approved adult full-body photograph, sample 02' },
  { id: 'person-portrait-01', displayName: 'Portrait · 01', photoType: 'portrait', imagePath: '/demo/people/portrait-01.jpg', alt: 'AI-generated fictional adult portrait with a clear face', sampleNote: 'AI-generated adult' },
  { id: 'person-portrait-02', displayName: 'Portrait · 02', photoType: 'portrait', imagePath: '/demo/people/portrait-02.jpg', alt: 'Approved adult portrait photograph, sample 02' },
];
export const dresses: readonly DressItem[] = [
  { id: 'dress-western-01', displayName: 'The classic gown', category: 'western', structure: 'multi-piece', imagePath: '/demo/dresses/western-gown-01.jpg', alt: 'Ivory historical wedding gown by Moyen, circa 1880, on a museum mannequin', notes: 'Historic gown · The Met' },
  { id: 'dress-western-02', displayName: 'The detailed gown', category: 'western', structure: 'one-piece', imagePath: '/demo/dresses/western-gown-02.jpg', alt: 'Approved detailed Western wedding gown, sample 02', notes: 'Texture & delicate details' },
  { id: 'dress-south-asian-01', displayName: 'The bridal lehenga', category: 'south-asian', structure: 'multi-piece', imagePath: '/demo/dresses/south-asian-lehenga-01.jpg', alt: 'Red and gold bridal lehenga with blouse, skirt and dupatta on a shop mannequin', notes: 'Blouse, skirt & dupatta' },
  { id: 'dress-south-asian-02', displayName: 'The bridal ensemble', category: 'south-asian', structure: 'multi-piece', imagePath: '/demo/dresses/south-asian-lehenga-02.jpg', alt: 'Approved South Asian bridal ensemble, sample 02', notes: 'A coordinated celebration' },
];
export const catalog = [...people, ...dresses];
export function previewMode(person: PersonItem): PreviewMode { return person.photoType === 'full-body' ? 'virtual-try-on' : 'bridal-look-preview'; }
export function placeholderFor(item: PersonItem | DressItem) {
  return 'photoType' in item ? `/demo/placeholders/${item.photoType}.svg` : `/demo/placeholders/${item.category}.svg`;
}
