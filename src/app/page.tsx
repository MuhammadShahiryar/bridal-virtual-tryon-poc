import { Flower2, MoveUpRight, ShieldCheck } from 'lucide-react';
import { TryOnWorkspace } from '@/components/tryon/TryOnWorkspace';
import { assetReadiness } from '@/lib/assets/load-demo-image';
import { liveConfigurationError, providerMode } from '@/lib/ai/service';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export default async function Home() {
  const assets = await assetReadiness();
  let isMock = true;
  let configurationError: string | undefined;
  try { isMock = providerMode() === 'mock'; configurationError = isMock ? undefined : liveConfigurationError(); }
  catch { configurationError = 'Provider mode is invalid. Ask the operator to set mock or live.'; }
  const missingCount = Object.values(assets).filter(asset => !asset.available).length;
  return <>
    <header className="site-header"><a href="#" className="brand" aria-label="The Bridal Atelier home"><Flower2 size={30} strokeWidth={1.1} aria-hidden="true" /><span>THE BRIDAL <b>ATELIER</b></span></a><div className="header-right"><a href="#how-it-works">The experience <MoveUpRight size={12} /></a><span className="prototype-badge">PROTOTYPE</span></div></header>
    <main><section className="hero"><div className="hero-topline"><span /> A LITTLE IMAGINATION, A BEAUTIFUL POSSIBILITY <span /></div><h1>Bridal Virtual <em>Try-On</em></h1><p>Discover your bridal expression, before the big day.<br />Explore Western gowns and South Asian ensembles in a look inspired by you.</p><div className="hero-metadata"><span>01 / CHOOSE YOUR PHOTO</span><span className="gold-dot">·</span><span>02 / FIND YOUR OUTFIT</span><span className="gold-dot">·</span><span>03 / ENVISION YOUR LOOK</span></div></section>
    {(isMock || missingCount > 0) && <div className="demo-banner"><div><ShieldCheck size={18} aria-hidden="true" /><p><strong>{isMock ? 'You’re in the preview atelier.' : 'Your sample collection needs photographs.'}</strong> {isMock ? 'Explore the complete experience without making AI calls.' : 'Live generation stays disabled for missing samples.'}</p></div><span>{missingCount > 0 ? `${missingCount} sample photos to add` : 'All samples ready'}</span></div>}
    <TryOnWorkspace assets={assets} isMock={isMock} configurationError={configurationError} />
    <section className="experience-notes" id="how-it-works"><div><span className="eyebrow">THOUGHTFULLY IMAGINED</span><h2>Two ways to see{' '}<br /><em>what could be.</em></h2></div><article><span className="note-number">01 — FULL-BODY</span><h3>Your photo, a new outfit.</h3><p>Virtual Try-On places an outfit onto an existing full-body photograph, with best-effort preservation of your pose and appearance.</p></article><article><span className="note-number">02 — PORTRAIT</span><h3>A face-inspired bridal look.</h3><p>A portrait guides a newly generated fashion image. Body shape, pose and background change, and facial resemblance can vary.</p></article></section>
    </main><footer className="site-footer"><div><Flower2 size={18} strokeWidth={1} aria-hidden="true" /><span>Made for imagination. Meant for exploration.</span></div><p>AI may alter garment details and appearance. No sizing, tailoring or fit guarantee.<br />Included people are fictional AI-generated adults. No camera, uploads or permanent result storage.<br /><a href="/demo/image-credits.txt">Sample image sources &amp; licenses</a></p><span>BRIDAL ATELIER / CONCEPT STUDIO</span></footer>
  </>;
}
