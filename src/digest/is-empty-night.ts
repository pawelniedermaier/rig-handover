import type { NightDigest } from './types.js';

export function isEmptyNight(digest: NightDigest): boolean {
  return digest.rows.length === 0 && digest.badLines === 0;
}
