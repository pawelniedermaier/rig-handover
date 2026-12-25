import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DigestRow, JobStatus, NightDigest, ReadNight } from './types.js';

type RunEvent = {
  at: string;
  job: string;
  status: JobStatus;
  owner: string | null;
  error?: string;
};

const STATUSES: readonly JobStatus[] = ['ok', 'retry', 'fail'];

function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === 'string' && STATUSES.includes(value as JobStatus);
}

function parseEvent(value: unknown): RunEvent | null {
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
  return {
    at: row.at,
    job: row.job,
    status: row.status,
    owner: row.owner,
    error: row.error,
  };
}

function emptyRow(event: RunEvent): DigestRow {
  return {
    job: event.job,
    owner: event.owner,
    runs: 0,
    retries: 0,
    lastStatus: event.status,
    lastError: event.error ?? null,
    firstAt: event.at,
    lastAt: event.at,
  };
}

export const readNight: ReadNight = (runsDir, night) => {
  const path = join(runsDir, `${night}.jsonl`);
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    return null;
  }
  const rows = new Map<string, DigestRow>();
  let badLines = 0;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '') {
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(line) as unknown;
    } catch {
      badLines += 1;
      continue;
    }
    const event = parseEvent(parsed);
    if (event === null) {
      badLines += 1;
      continue;
    }
    const current = rows.get(event.job) ?? emptyRow(event);
    current.runs += 1;
    if (event.status === 'retry') {
      current.retries += 1;
    }
    current.owner = event.owner;
    current.lastStatus = event.status;
    current.lastError = event.error ?? null;
    current.lastAt = event.at;
    rows.set(event.job, current);
  }
  const digest: NightDigest = {
    night,
    rows: [...rows.values()],
    badLines,
  };
  return digest;
};
