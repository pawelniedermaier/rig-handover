import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { JobStatus } from './types.js';

export type NightEventCounts = {
  ok: number;
  retry: number;
  fail: number;
};

const STATUSES: readonly JobStatus[] = ['ok', 'retry', 'fail'];

function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === 'string' && STATUSES.includes(value as JobStatus);
}

function parseStatus(value: unknown): JobStatus | null {
  if (value === null || typeof value !== 'object') {
    return null;
  }
  const row = value as Record<string, unknown>;
  if (typeof row.at !== 'string' || typeof row.job !== 'string' || !isJobStatus(row.status)) {
    return null;
  }
  if (row.owner !== null && typeof row.owner !== 'string') {
    return null;
  }
  if (row.error !== undefined && typeof row.error !== 'string') {
    return null;
  }
  return row.status;
}

function emptyCounts(): NightEventCounts {
  return { ok: 0, retry: 0, fail: 0 };
}

/** Count ok / retry / fail events in a night log. Bad lines are skipped, never thrown. */
export function countNightEvents(runsDir: string, night: string): NightEventCounts | null {
  const path = join(runsDir, `${night}.jsonl`);
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    return null;
  }
  const counts = emptyCounts();
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '') {
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(line) as unknown;
    } catch {
      continue;
    }
    const status = parseStatus(parsed);
    if (status === null) {
      continue;
    }
    counts[status] += 1;
  }
  return counts;
}
