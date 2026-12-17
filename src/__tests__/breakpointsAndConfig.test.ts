/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { loadAppConfig } from '../config/appConfig.ts';
import {
  calculateStickyViewportBudget,
  detectInteractionMode,
  resolveBreakpoint,
} from '../lib/breakpoints.ts';
import { InputValidationError } from '../lib/security.ts';

describe('Mobile-first breakpoints, touch/hover rules, and externalized config', () => {
  it('resolves 320px, 480px, 768px, 1024px, and 1280px+ breakpoints accurately', () => {
    expect(resolveBreakpoint(320)).toMatchObject({
      id: 'xs-320',
      columns: 1,
      touchTargetMinPx: 44,
      showInlineSidebar: false,
      useHorizontalSnapStrip: true,
    });
    expect(resolveBreakpoint(480)).toMatchObject({
      id: 'sm-480',
      columns: 2,
      showInlineSidebar: false,
    });
    expect(resolveBreakpoint(768)).toMatchObject({
      id: 'md-768',
      columns: 3,
      showInlineSidebar: false,
    });
    expect(resolveBreakpoint(1024)).toMatchObject({
      id: 'lg-1024',
      columns: 3,
      showInlineSidebar: true,
      useHorizontalSnapStrip: false,
    });
    expect(resolveBreakpoint(1440)).toMatchObject({
      id: 'xl-1280',
      columns: 4,
      showInlineSidebar: true,
    });
  });

  it('detects touch (coarse/no-hover) vs mouse (fine/hover) interaction profiles', () => {
    expect(detectInteractionMode(false, true)).toBe('coarse-touch');
    expect(detectInteractionMode(true, false)).toBe('fine-hover');
    expect(detectInteractionMode(true, true)).toBe('coarse-touch');
  });

  it('enforces the 15% mobile sticky viewport budget', () => {
    const mobileBudget = calculateStickyViewportBudget(56, 0, 667);
    expect(mobileBudget.withinFifteenPercentCap).toBe(true);
    expect(mobileBudget.percentOfViewport).toBeLessThanOrEqual(15);

    const overBudget = calculateStickyViewportBudget(80, 72, 600);
    expect(overBudget.withinFifteenPercentCap).toBe(false);
  });

  it('verifies CSS stylesheet defines mobile-first media queries, touch-snap, and touch/hover separation', () => {
    const cssPath = path.resolve(__dirname, '../index.css');
    const css = fs.readFileSync(cssPath, 'utf8');

    expect(css).toContain('@media (min-width: 480px)');
    expect(css).toContain('@media (min-width: 768px)');
    expect(css).toContain('@media (min-width: 1024px)');
    expect(css).toContain('@media (min-width: 1280px)');
    expect(css).toContain('@media (hover: none) and (pointer: coarse)');
    expect(css).toContain('@media (hover: hover) and (pointer: fine)');
    expect(css).toContain('scroll-snap-type: x mandatory');
    expect(css).toContain('min-height: 44px');
  });

  it('loads valid externalized config and rejects out-of-bounds or unsafe env values', () => {
    const defaultCfg = loadAppConfig({});
    expect(defaultCfg.appName).toBe('Vespera Objects');
    expect(defaultCfg.recordCount).toBe(15_000);
    expect(defaultCfg.defaultPageSize).toBe(24);
    expect(defaultCfg.devPort).toBe(3000);

    const customCfg = loadAppConfig({
      VITE_APP_NAME: 'Nordik Studio',
      VITE_CATALOG_RECORD_COUNT: '500',
      VITE_DEFAULT_PAGE_SIZE: '12',
      VITE_MAX_PAGE_SIZE: '48',
      PORT: '8080',
    });
    expect(customCfg).toEqual({
      appName: 'Nordik Studio',
      recordCount: 500,
      defaultPageSize: 12,
      maxPageSize: 48,
      devPort: 8080,
    });

    expect(() => loadAppConfig({ VITE_APP_NAME: '<script>x</script>' })).toThrow(
      InputValidationError
    );
    expect(() => loadAppConfig({ VITE_CATALOG_RECORD_COUNT: '999999' })).toThrow(
      InputValidationError
    );
    expect(() =>
      loadAppConfig({ VITE_DEFAULT_PAGE_SIZE: '80', VITE_MAX_PAGE_SIZE: '48' })
    ).toThrow(InputValidationError);
    expect(() => loadAppConfig({ PORT: '70000' })).toThrow(InputValidationError);
  });
});
