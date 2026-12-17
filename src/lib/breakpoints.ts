/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { validateBoundedInt } from './security.ts';

export type BreakpointId = 'xs-320' | 'sm-480' | 'md-768' | 'lg-1024' | 'xl-1280';

export type InteractionMode = 'coarse-touch' | 'fine-hover' | 'hybrid';

export interface BreakpointSpec {
  readonly id: BreakpointId;
  readonly label: string;
  readonly minWidthPx: number;
  readonly columns: 1 | 2 | 3 | 4;
  readonly touchTargetMinPx: number;
  readonly stickyCapPercent: number;
  readonly showInlineSidebar: boolean;
  readonly useHorizontalSnapStrip: boolean;
  readonly containerPaddingPx: number;
}

export const BREAKPOINT_SPECS: readonly BreakpointSpec[] = Object.freeze([
  {
    id: 'xs-320',
    label: '320px Mobile',
    minWidthPx: 320,
    columns: 1,
    touchTargetMinPx: 44,
    stickyCapPercent: 15,
    showInlineSidebar: false,
    useHorizontalSnapStrip: true,
    containerPaddingPx: 16,
  },
  {
    id: 'sm-480',
    label: '480px Large Mobile',
    minWidthPx: 480,
    columns: 2,
    touchTargetMinPx: 44,
    stickyCapPercent: 15,
    showInlineSidebar: false,
    useHorizontalSnapStrip: true,
    containerPaddingPx: 16,
  },
  {
    id: 'md-768',
    label: '768px Tablet',
    minWidthPx: 768,
    columns: 3,
    touchTargetMinPx: 44,
    stickyCapPercent: 15,
    showInlineSidebar: false,
    useHorizontalSnapStrip: true,
    containerPaddingPx: 24,
  },
  {
    id: 'lg-1024',
    label: '1024px Desktop',
    minWidthPx: 1024,
    columns: 3,
    touchTargetMinPx: 44,
    stickyCapPercent: 15,
    showInlineSidebar: true,
    useHorizontalSnapStrip: false,
    containerPaddingPx: 32,
  },
  {
    id: 'xl-1280',
    label: '1280px+ Wide',
    minWidthPx: 1280,
    columns: 4,
    touchTargetMinPx: 44,
    stickyCapPercent: 15,
    showInlineSidebar: true,
    useHorizontalSnapStrip: false,
    containerPaddingPx: 40,
  },
]);

export function resolveBreakpoint(viewportWidthPx: number): BreakpointSpec {
  const safeWidth = validateBoundedInt(Math.round(viewportWidthPx), 'Viewport width', 240, 10_000);

  if (safeWidth >= 1280) return BREAKPOINT_SPECS[4];
  if (safeWidth >= 1024) return BREAKPOINT_SPECS[3];
  if (safeWidth >= 768) return BREAKPOINT_SPECS[2];
  if (safeWidth >= 480) return BREAKPOINT_SPECS[1];
  return BREAKPOINT_SPECS[0];
}

export function detectInteractionMode(
  hasFineHover: boolean,
  hasCoarseNoHover: boolean
): InteractionMode {
  if (hasCoarseNoHover && !hasFineHover) {
    return 'coarse-touch';
  }
  if (hasFineHover && !hasCoarseNoHover) {
    return 'fine-hover';
  }
  return hasCoarseNoHover ? 'coarse-touch' : 'hybrid';
}

export interface StickyBudgetResult {
  readonly totalStickyPx: number;
  readonly viewportHeightPx: number;
  readonly percentOfViewport: number;
  readonly withinFifteenPercentCap: boolean;
}

export function calculateStickyViewportBudget(
  headerPx: number,
  bottomBarPx: number,
  viewportHeightPx: number
): StickyBudgetResult {
  const safeHeader = validateBoundedInt(Math.round(headerPx), 'Header height', 0, 400);
  const safeBottom = validateBoundedInt(Math.round(bottomBarPx), 'Bottom bar height', 0, 400);
  const safeViewport = validateBoundedInt(Math.round(viewportHeightPx), 'Viewport height', 320, 4000);

  const totalStickyPx = safeHeader + safeBottom;
  const percentOfViewport = Math.round((totalStickyPx / safeViewport) * 1000) / 10;

  return {
    totalStickyPx,
    viewportHeightPx: safeViewport,
    percentOfViewport,
    withinFifteenPercentCap: percentOfViewport <= 15,
  };
}
