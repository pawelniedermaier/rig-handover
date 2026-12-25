import type { DigestRow } from './types.js';

export function sortRowsByJob(rows: readonly DigestRow[]): DigestRow[] {
  return [...rows].sort((left, right) => left.job.localeCompare(right.job));
}
