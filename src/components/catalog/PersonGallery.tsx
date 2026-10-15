import { Check } from 'lucide-react';
import { people } from '@/lib/catalog';
import { CatalogImage } from '@/components/ui/CatalogImage';
import type { AssetReadiness } from '@/types/tryon';
export function PersonGallery({ selected, onSelect, disabled, assets }: { selected: string; onSelect: (id: string) => void; disabled: boolean; assets: AssetReadiness }) {
  return <div className="person-grid" role="group" aria-label="Choose a person">
    {people.map(person => <button key={person.id} type="button" className={`catalog-card ${selected === person.id ? 'selected' : ''}`} aria-pressed={selected === person.id} disabled={disabled} onClick={() => onSelect(person.id)}>
      <div className="person-image"><CatalogImage item={person} available={!!assets[person.id]?.available} />{selected === person.id && <span className="selection-check"><Check size={13} aria-hidden="true" /></span>}</div>
      <span className="card-name">{person.displayName}</span><span className="card-meta">{assets[person.id]?.available ? person.sampleNote || 'Sample ready' : 'Photo not added'}</span>
    </button>)}
  </div>;
}
