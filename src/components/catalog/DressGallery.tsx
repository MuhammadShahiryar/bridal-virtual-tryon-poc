import { Check } from 'lucide-react';
import { dresses } from '@/lib/catalog';
import { CatalogImage } from '@/components/ui/CatalogImage';
import type { AssetReadiness, DressCategory } from '@/types/tryon';
export function DressGallery({ selected, onSelect, disabled, assets, filter, onFilter }: { selected: string; onSelect: (id: string) => void; disabled: boolean; assets: AssetReadiness; filter: DressCategory | 'all'; onFilter: (value: DressCategory | 'all') => void }) {
  return <>
    <div className="filter-tabs" role="group" aria-label="Outfit collection">{(['all', 'western', 'south-asian'] as const).map(value => <button key={value} type="button" aria-pressed={filter === value} disabled={disabled} onClick={() => onFilter(value)}>{value === 'all' ? 'All outfits' : value === 'western' ? 'Western' : 'South Asian'}</button>)}</div>
    <div className="dress-grid" role="group" aria-label="Choose an outfit">{dresses.filter(dress => filter === 'all' || dress.category === filter).map(dress => <button key={dress.id} type="button" aria-pressed={selected === dress.id} disabled={disabled} className={`catalog-card ${selected === dress.id ? 'selected' : ''}`} onClick={() => onSelect(dress.id)}>
      <div className={`dress-image ${dress.category}`}><CatalogImage item={dress} available={!!assets[dress.id]?.available} /><span className="collection-tag">{dress.category === 'western' ? 'Western' : 'South Asian'}</span>{selected === dress.id && <span className="selection-check"><Check size={13} aria-hidden="true" /></span>}</div>
      <span className="card-name">{dress.displayName}</span><span className="card-meta">{dress.notes}</span>{!assets[dress.id]?.available && <span className="missing-label">Photo not added</span>}
    </button>)}</div>
  </>;
}
