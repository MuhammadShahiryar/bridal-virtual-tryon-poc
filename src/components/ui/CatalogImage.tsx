'use client';
import Image from 'next/image';
import { useState } from 'react';
import { placeholderFor } from '@/lib/catalog';
import type { CatalogItem } from '@/types/tryon';
export function CatalogImage({ item, available }: { item: CatalogItem; available: boolean }) {
  const [failedPath, setFailedPath] = useState<string>();
  const showPhoto = available && failedPath !== item.imagePath;
  return <Image src={showPhoto ? item.imagePath : placeholderFor(item)} alt={showPhoto ? item.alt : `Illustration placeholder for ${item.displayName}; sample photo unavailable`} fill sizes="(max-width: 640px) 45vw, 180px" className="object-contain" onError={() => setFailedPath(item.imagePath)} unoptimized={!showPhoto} />;
}
