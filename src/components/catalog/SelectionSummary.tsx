import { ArrowRight, ShieldCheck } from 'lucide-react';
import { CatalogImage } from '@/components/ui/CatalogImage';
import type { AssetReadiness, DressItem, PersonItem } from '@/types/tryon';
export function SelectionSummary({ person, dress, assets }: { person: PersonItem; dress: DressItem; assets: AssetReadiness }) {
  return <div className="selection-summary"><div><div className="summary-thumb"><CatalogImage item={person} available={!!assets[person.id]?.available} /></div><span>{person.displayName}</span><ArrowRight size={14} aria-hidden="true" /><div className="summary-thumb"><CatalogImage item={dress} available={!!assets[dress.id]?.available} /></div><span>{dress.displayName}</span></div><p><ShieldCheck size={13} aria-hidden="true" /> Approved samples only. Visual exploration, never a fit guarantee.</p></div>;
}
