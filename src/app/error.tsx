'use client';
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="hero"><h1>The atelier needs a moment.</h1><p role="alert">This page could not load. Please try again or contact the demo operator.</p><button className="secondary-button" onClick={reset}>Try loading again</button></main>; }
