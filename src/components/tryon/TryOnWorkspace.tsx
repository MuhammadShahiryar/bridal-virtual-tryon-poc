'use client';
import { ArrowRight, Flower2, Info, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { people, dresses } from '@/lib/catalog';
import type { AssetReadiness, DressCategory } from '@/types/tryon';
import { PersonGallery } from '@/components/catalog/PersonGallery';
import { DressGallery } from '@/components/catalog/DressGallery';
import { SelectionSummary } from '@/components/catalog/SelectionSummary';
import { TryOnProgress } from './TryOnProgress';
import { TryOnResult } from './TryOnResult';
import { useTryOn } from './useTryOn';
export function TryOnWorkspace({ assets, isMock, configurationError }: { assets: AssetReadiness; isMock: boolean; configurationError?: string }) {
  const [personId, setPersonId] = useState(people[0].id);
  const [dressId, setDressId] = useState(dresses[0].id);
  const [filter, setFilter] = useState<DressCategory | 'all'>('all');
  const [snapshot, setSnapshot] = useState({ personId, dressId });
  const generation = useTryOn(isMock);
  const person = people.find(item => item.id === personId)!;
  const dress = dresses.find(item => item.id === dressId)!;
  const missing = !assets[personId]?.available || !assets[dressId]?.available;
  const running = generation.phase === 'submitting' || generation.phase === 'polling';
  const buttonLabel = running ? 'Generating…' : isMock ? 'Simulate Preview' : generation.phase === 'completed' ? 'Generate Another Look' : person.photoType === 'full-body' ? 'Try On This Dress' : 'Generate Bridal Look';
  function selectFilter(value: DressCategory | 'all') {
    setFilter(value);
    if (value !== 'all' && dress.category !== value) setDressId(dresses.find(item => item.category === value)!.id);
  }
  const resultPerson = people.find(item => item.id === snapshot.personId)!;
  const resultDress = dresses.find(item => item.id === snapshot.dressId)!;
  return <div className="workspace" id="atelier">
    <div className="selection-panel">
      <section className="selection-section"><div className="section-heading"><span className="step-number">01</span><div><h2>Begin with a photograph</h2><p>Choose a full-body photo or a face reference.</p></div></div><PersonGallery selected={personId} onSelect={setPersonId} disabled={generation.locked} assets={assets} /></section>
      <section className="selection-section outfit-section"><div className="section-heading"><span className="step-number">02</span><div><h2>Find your bridal expression</h2><p>Two traditions. A world of possibility.</p></div></div><DressGallery selected={dressId} onSelect={setDressId} disabled={generation.locked} assets={assets} filter={filter} onFilter={selectFilter} /></section>
      <section className="generate-section" aria-label="Generate your selection"><SelectionSummary person={person} dress={dress} assets={assets} /><div className="mode-description"><span className="mode-dot" /><strong>{person.photoType === 'full-body' ? 'Virtual Try-On' : 'AI Bridal Look Preview'}</strong><p>{person.photoType === 'full-body' ? 'Preview this outfit on the selected full-body photograph.' : 'Creates a new full-length look from a face reference. Original body shape, pose and background will not be preserved.'}</p></div>
        {configurationError && <p role="alert" className="config-error">{configurationError}</p>}
        {!isMock && missing && <p className="asset-warning">Add the selected sample files to continue. {assets[personId]?.message || assets[dressId]?.message}</p>}
        <button className="primary-button" type="button" disabled={generation.locked || !!configurationError || (!isMock && missing)} onClick={() => { setSnapshot({ personId, dressId }); void generation.submit(personId, dressId); }}><Sparkles size={17} aria-hidden="true" />{buttonLabel}<ArrowRight size={17} aria-hidden="true" /></button>
        <p className="cta-note">{isMock ? 'A complimentary simulation · No AI calls or credits used' : 'One image · fast / 1K · This action uses paid FASHN credits'}</p>
      </section>
    </div>
    <aside className="result-panel" aria-label="Bridal preview"><div className="result-panel-heading"><span>Your bridal preview</span><span className="small-badge">{isMock ? 'MOCK MODE' : 'LIVE MODE'}</span></div>
      {running ? <TryOnProgress status={generation.state?.status} isMock={isMock} /> : generation.state?.status === 'completed' && generation.job ? <TryOnResult key={generation.job.predictionId} job={generation.job} state={generation.state} person={resultPerson} dress={resultDress} available={!!assets[resultPerson.id]?.available} /> : <div className="result-empty"><div className="empty-arch"><Flower2 size={54} strokeWidth={0.8} aria-hidden="true" /><span>made for a moment</span></div><p className="eyebrow">IMAGINE THE POSSIBILITIES</p><h3>A new chapter.<br /><em>A beautiful beginning.</em></h3><p>Select a photograph and an outfit.<br />Your bridal preview will appear here.</p><div className="empty-detail"><span /> <Flower2 size={14} aria-hidden="true" /> <span /></div></div>}
      <div aria-live="polite" className="sr-only">{running ? `Generation ${generation.state?.status || 'submitting'}` : generation.phase === 'completed' ? 'Preview complete' : ''}</div>
      {generation.error && <div className="result-error"><p role="alert">{generation.error}</p>{generation.job && generation.phase === 'paused' && <><div className="result-actions"><button className="secondary-button" type="button" onClick={generation.retryStatus}>Retry Checking Status</button><button className="text-link" type="button" onClick={generation.leavePreview}>Leave this preview</button></div><p className="expiry-note">Checking uses the existing prediction. Leaving does not cancel or refund it, and discards its status link from this page.</p></>}</div>}
      <div className="result-panel-footer"><Info size={14} aria-hidden="true" /><span>{isMock ? 'Mock preview — not AI-generated' : 'AI-assisted visual exploration. Not a fitting tool.'}</span></div>
    </aside>
  </div>;
}
