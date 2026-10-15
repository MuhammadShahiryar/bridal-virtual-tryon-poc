import type { DressCategory } from '@/types/tryon';
export function portraitPrompt(category: DressCategory) {
  const base = 'Photorealistic full-length adult bridal fashion photograph, head-to-toe composition, natural proportions, natural hands and feet, elegant neutral studio. Preserve the product colors and details as faithfully as possible. ';
  return base + (category === 'western' ? 'Elegant Western wedding gown, complete gown and hemline in frame.' : 'South Asian bridal editorial, complete blouse, skirt or lehenga and coordinated dupatta visible; preserve intricate embroidery where possible.');
}
