import type { DigestRow } from './types.js';

const WARN_RETRY_THRESHOLD = 3;

export function isWarnRow(row: DigestRow): boolean {
  return row.retries >= WARN_RETRY_THRESHOLD || row.lastStatus === 'fail';
}
