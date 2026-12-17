/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  totalCatalogCount: number;
  generationMs: number;
  onExploreCatalogue: () => void;
  onOpenInspector: () => void;
}

export function HeroSection({
  totalCatalogCount,
  generationMs,
  onExploreCatalogue,
  onOpenInspector,
}: HeroSectionProps) {
  return (
    <section id="top" className="pt-6 pb-8 md:pt-10 md:pb-12">
      <div className="catalogue-shell">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch bg-white border border-black/8 rounded-2xl overflow-hidden">
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#525866]">
                Architectural Edition · {totalCatalogCount.toLocaleString()} Indexed Objects
              </p>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#111318] leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Precision furniture, lighting, and acoustic hardware.
              </h1>
              <p className="text-sm sm:text-base text-[#525866] leading-relaxed max-w-md">
                Engineered for tactile endurance across residential and studio spaces. Responsive across 320px thumb-reach viewports through 1280px+ studio grids.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExploreCatalogue}
                className="touch-target interactive-btn inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E40AF] hover:bg-[#1D4ED8] text-white text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenInspector}
                className="touch-target interactive-btn inline-flex items-center justify-center px-4 py-3 rounded-xl border border-black/12 bg-[#F5F6F8] text-[#111318] text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
              >
                Scale & Breakpoint Specs
              </button>
            </div>

            <div className="pt-4 border-t border-black/8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#525866]">
              <span className="font-mono-nums">{totalCatalogCount.toLocaleString()} SKUs</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums">Indexed in {generationMs.toFixed(1)} ms</span>
              <span aria-hidden="true">·</span>
              <span>44px+ Touch Targets</span>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[320px] lg:min-h-[420px] bg-[#EBEDF2]">
            <img
              src="/src/assets/images/hero_architectural_studio_1797488238615.jpg"
              alt="Minimalist architectural showroom with sculpted lounge chair, floor lamp, and audio console"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
