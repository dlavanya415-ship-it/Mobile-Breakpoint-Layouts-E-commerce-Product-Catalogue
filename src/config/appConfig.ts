/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  MAX_NAME_LENGTH,
  MAX_PAGE_SIZE_LIMIT,
  MAX_RECORD_COUNT,
  MIN_PAGE_SIZE_LIMIT,
  MIN_RECORD_COUNT,
  validateBoundedInt,
  validateSafeText,
} from '../lib/security.ts';

export interface AppConfig {
  readonly appName: string;
  readonly recordCount: number;
  readonly defaultPageSize: number;
  readonly maxPageSize: number;
  readonly devPort: number;
}

export interface EnvLike {
  [key: string]: string | boolean | undefined;
}

const DEFAULT_APP_NAME = 'Vespera Objects';
const DEFAULT_RECORD_COUNT = 15_000;
const DEFAULT_PAGE_SIZE = 24;
const DEFAULT_MAX_PAGE_SIZE = 96;
const DEFAULT_PORT = 3000;

export function loadAppConfig(envSource?: EnvLike): AppConfig {
  const env: EnvLike =
    envSource ??
    ((typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: EnvLike }).env) || {});

  const rawName = env.VITE_APP_NAME;
  const appName =
    typeof rawName === 'string' && rawName.trim() !== ''
      ? validateSafeText(rawName, 'VITE_APP_NAME', MAX_NAME_LENGTH)
      : DEFAULT_APP_NAME;

  const rawRecordCount = env.VITE_CATALOG_RECORD_COUNT;
  const recordCount =
    rawRecordCount !== undefined && String(rawRecordCount).trim() !== ''
      ? validateBoundedInt(rawRecordCount, 'VITE_CATALOG_RECORD_COUNT', MIN_RECORD_COUNT, MAX_RECORD_COUNT)
      : DEFAULT_RECORD_COUNT;

  const rawMaxPageSize = env.VITE_MAX_PAGE_SIZE;
  const maxPageSize =
    rawMaxPageSize !== undefined && String(rawMaxPageSize).trim() !== ''
      ? validateBoundedInt(rawMaxPageSize, 'VITE_MAX_PAGE_SIZE', MIN_PAGE_SIZE_LIMIT, MAX_PAGE_SIZE_LIMIT)
      : DEFAULT_MAX_PAGE_SIZE;

  const rawDefaultPageSize = env.VITE_DEFAULT_PAGE_SIZE;
  const defaultPageSize =
    rawDefaultPageSize !== undefined && String(rawDefaultPageSize).trim() !== ''
      ? validateBoundedInt(rawDefaultPageSize, 'VITE_DEFAULT_PAGE_SIZE', MIN_PAGE_SIZE_LIMIT, maxPageSize)
      : Math.min(DEFAULT_PAGE_SIZE, maxPageSize);

  const rawPort = env.PORT ?? env.VITE_PORT;
  const devPort =
    rawPort !== undefined && String(rawPort).trim() !== ''
      ? validateBoundedInt(rawPort, 'PORT', 1, 65_535)
      : DEFAULT_PORT;

  return Object.freeze({
    appName,
    recordCount,
    defaultPageSize,
    maxPageSize,
    devPort,
  });
}
