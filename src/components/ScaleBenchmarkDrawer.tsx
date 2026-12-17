/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X } from 'lucide-react';
import {
  BREAKPOINT_SPECS,
  calculateStickyViewportBudget,
  type BreakpointSpec,
  type InteractionMode,
} from '../lib/breakpoints.ts';
import type { CatalogQueryTimings } from '../lib/catalogEngine.ts';

interface ScaleBenchmarkDrawerProps {
  open: boolean;
  onClose: () => void;
  viewportWidth: number;
  viewportHeight: number;
  activeBreakpoint: BreakpointSpec;
  interactionMode: InteractionMode;
  recordCount: number;
  generationMs: number;
  queryTimings: CatalogQueryTimings;
}

export function ScaleBenchmarkDrawer({
  open,
  onClose,
  viewportWidth,
  viewportHeight,
  activeBreakpoint,
  interactionMode,
  recordCount,
  generationMs,
  queryTimings,
}: ScaleBenchmarkDrawerProps) {
  if (!open) return null;

  const stickyBudget = calculateStickyViewportBudget(56, 0, Math.max(320, viewportHeight));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-xs md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Scale and responsive breakpoint specifications"
    >
      <div className="w-full md:max-w-2xl bg-white rounded-t-3xl md:rounded-2xl border border-black/10 overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 border-b border-black/8 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#111318]">
            Responsive Breakpoints & Scale Measurements
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specifications"
            className="touch-target interactive-btn inline-flex items-center justify-center rounded-xl bg-[#F5F6F8] border border-black/10 text-[#111318]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F5F6F8] border border-black/6">
              <p className="text-[11px] uppercase tracking-wider text-[#525866]">Viewport</p>
              <p className="font-mono-nums text-base font-semibold text-[#111318] mt-1">
                {viewportWidth}px
              </p>
              <p className="text-xs text-[#525866]">{activeBreakpoint.label}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F6F8] border border-black/6">
              <p className="text-[11px] uppercase tracking-wider text-[#525866]">Pointer Mode</p>
              <p className="text-base font-semibold text-[#111318] mt-1">
                {interactionMode === 'coarse-touch' ? 'Touch (Coarse)' : interactionMode === 'fine-hover' ? 'Hover (Fine)' : 'Hybrid'}
              </p>
              <p className="text-xs text-[#525866]">44px+ hitboxes</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F6F8] border border-black/6">
              <p className="text-[11px] uppercase tracking-wider text-[#525866]">Catalog Gen</p>
              <p className="font-mono-nums text-base font-semibold text-[#111318] mt-1">
                {generationMs.toFixed(2)} ms
              </p>
              <p className="text-xs text-[#525866] font-mono-nums">{recordCount.toLocaleString()} rows</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F6F8] border border-black/6">
              <p className="text-[11px] uppercase tracking-wider text-[#525866]">Filter + Page</p>
              <p className="font-mono-nums text-base font-semibold text-[#111318] mt-1">
                {queryTimings.totalQueryMs.toFixed(2)} ms
              </p>
              <p className="text-xs text-[#525866] font-mono-nums">
                Sticky {stickyBudget.percentOfViewport}% (&le;15%)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
              Mobile-First Breakpoint Matrix
            </h3>
            <div className="overflow-x-auto border border-black/8 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F6F8] text-[#525866] border-b border-black/8">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Breakpoint</th>
                    <th className="py-2.5 px-3 font-medium">Columns</th>
                    <th className="py-2.5 px-3 font-medium">Filter UI</th>
                    <th className="py-2.5 px-3 font-medium">Tap Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6">
                  {BREAKPOINT_SPECS.map((bp) => {
                    const isCurrent = bp.id === activeBreakpoint.id;
                    return (
                      <tr key={bp.id} className={isCurrent ? 'bg-[#1E40AF]/6 font-medium' : ''}>
                        <td className="py-2.5 px-3 font-mono-nums text-[#111318]">
                          {bp.label} {isCurrent ? '(Active)' : ''}
                        </td>
                        <td className="py-2.5 px-3 font-mono-nums">{bp.columns} col</td>
                        <td className="py-2.5 px-3">
                          {bp.showInlineSidebar ? 'Inline 280px Rail' : 'Bottom Sheet + Snap Strip'}
                        </td>
                        <td className="py-2.5 px-3 font-mono-nums">&ge;{bp.touchTargetMinPx}px</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
