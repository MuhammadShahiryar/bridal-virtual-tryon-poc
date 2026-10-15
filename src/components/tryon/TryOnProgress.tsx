import { LoaderCircle } from 'lucide-react';
export function TryOnProgress({ status, isMock }: { status?: string; isMock: boolean }) {
  const text = status === 'in_queue' ? 'Your look is in the queue' : status === 'processing' ? 'Creating your bridal look' : 'Preparing your selection';
  return <div className="result-empty"><div className="progress-orbit"><LoaderCircle size={34} className="spin" aria-hidden="true" /></div><p className="eyebrow">{isMock ? 'NO-CHARGE SIMULATION' : 'YOUR BRIDAL MOMENT'}</p><h3>{text}</h3><p>{isMock ? 'Walking through the demo. No photographs are being generated.' : 'A little patience for the details. Portrait previews can take longer.'}</p><div className="progress-steps" aria-hidden="true"><span className="active" /><span className={status !== 'starting' ? 'active' : ''} /><span className={status === 'processing' ? 'active' : ''} /></div></div>;
}
