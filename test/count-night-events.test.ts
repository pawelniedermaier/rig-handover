import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countNightEvents } from '../src/digest/count-night-events.js';

describe('countNightEvents', () => {
  it('counts retry events even when the job later succeeds', () => {
    const counts = countNightEvents('runs', '2026-10-28');
    expect(counts).toEqual({ ok: 10, retry: 4, fail: 1 });
  });

  it('counts a quiet night from its log events', () => {
    expect(countNightEvents('runs', '2026-10-27')).toEqual({ ok: 7, retry: 0, fail: 0 });
  });

  it('skips bad lines without throwing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'rig-counts-'));
    writeFileSync(
      join(dir, '2026-10-30.jsonl'),
      [
        '{"at":"2026-10-30T23:00:00+01:00","job":"lane/sync","status":"retry","owner":"rook"}',
        '{"at":"2026-10-30T23:00:10+01:00","job":"lane/sync","status":"ok","owner":"rook"}',
        '{"at":"2026-10-30T23:01:00+01:00","job":"lane/sy',
        'not json',
      ].join('\n'),
    );
    expect(countNightEvents(dir, '2026-10-30')).toEqual({ ok: 1, retry: 1, fail: 0 });
  });

  it('returns null when the night file is missing', () => {
    expect(countNightEvents('runs', '1999-01-01')).toBeNull();
  });
});
