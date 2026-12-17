/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import type { ProductCategory } from '../lib/catalogEngine.ts';

interface ProductVisualProps {
  imageUrl: string | null;
  name: string;
  category: ProductCategory;
  material: string;
}

function CategoryArchitecturalGlyph({ category }: { category: ProductCategory }) {
  switch (category) {
    case 'Textiles':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#111318]/75" fill="none" aria-hidden="true">
          <rect x="20" y="18" width="80" height="54" rx="6" stroke="currentColor" strokeWidth="1.75" />
          <path d="M20 34H100M20 50H100M36 18V72M56 18V72M76 18V72" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
        </svg>
      );
    case 'Storage':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#111318]/75" fill="none" aria-hidden="true">
          <rect x="24" y="16" width="72" height="58" rx="4" stroke="currentColor" strokeWidth="1.75" />
          <path d="M24 36H96M24 55H96M60 16V74" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="42" cy="26" r="2.5" fill="currentColor" />
          <circle cx="78" cy="45" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'Workspace':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#111318]/75" fill="none" aria-hidden="true">
          <rect x="18" y="22" width="84" height="38" rx="4" stroke="currentColor" strokeWidth="1.75" />
          <path d="M46 60L42 74H78L74 60" stroke="currentColor" strokeWidth="1.75" />
          <line x1="30" y1="34" x2="66" y2="34" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#111318]/75" fill="none" aria-hidden="true">
          <rect x="28" y="20" width="64" height="50" rx="6" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="60" cy="45" r="14" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function ProductVisual({ imageUrl, name, category, material }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={`${name} in ${material}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EBEDF2] via-[#F5F6F8] to-[#E2E6EE] p-4 select-none">
      <CategoryArchitecturalGlyph category={category} />
      <span className="mt-2 text-[11px] font-medium tracking-wider uppercase text-[#525866] text-center truncate max-w-full">
        {category}
      </span>
    </div>
  );
}
