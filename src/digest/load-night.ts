import { readNight } from './read-night.js';
import { sortRowsByJob } from './sort-rows.js';
import type { NightDigest } from './types.js';

export function loadNight(runsDir: string, night: string): NightDigest | null {
  const digest = readNight(runsDir, night);
  if (digest === null) {
    return null;
  }
  return {
    night: digest.night,
    rows: sortRowsByJob(digest.rows),
    badLines: digest.badLines,
  };
}
