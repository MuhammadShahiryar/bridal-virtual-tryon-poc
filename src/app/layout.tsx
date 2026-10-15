import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Bridal Virtual Try-On | The Bridal Atelier', description: 'Explore Western and South Asian bridal looks with full-body virtual try-on and portrait-inspired bridal previews. A controlled prototype.', robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
