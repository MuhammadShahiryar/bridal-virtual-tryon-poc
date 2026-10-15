'use client';
import Image from 'next/image';
import { useState } from 'react';
export function BeforeAfterComparison({ before, after }: { before: string; after: string }) {
  const [position, setPosition] = useState(50);
  const [failed, setFailed] = useState(false);
  if (failed) return <p role="alert" className="result-note">This image could not load and may have expired. Try the full-size link or request a new look.</p>;
  return <div className="comparison"><div className="comparison-images">
    <Image src={after} alt="AI virtual try-on result" fill unoptimized className="object-contain" onError={() => setFailed(true)} />
    <div className="comparison-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}><Image src={before} alt="Original full-body photograph" fill unoptimized className="object-contain" onError={() => setFailed(true)} /></div>
    <span className="comparison-line" style={{ left: `${position}%` }} /><span className="compare-label before">Original</span><span className="compare-label after">AI try-on</span>
  </div><label className="slider-label">Compare original and try-on<input aria-label="Before and after comparison" type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))} /></label></div>;
}
