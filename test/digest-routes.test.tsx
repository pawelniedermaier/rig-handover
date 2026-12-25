import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { RigConfig } from '../src/config.js';
import type { NightDigest } from '../src/digest/types.js';

const FIXTURE_NIGHT = '2026-11-01';
const EMPTY_NIGHT = '2026-11-02';
const BAD_LINE_NIGHT = '2026-11-03';
const MISSING_NIGHT = '2026-11-04';

const FIXTURE_LOG = [
  '{"at":"2026-11-01T23:00:02+01:00","job":"rig/rotate-logs","status":"ok","owner":"lane-07"}',
  '{"at":"2026-11-01T23:00:06+01:00","job":"lane/sync","status":"ok","owner":"rook"}',
  '{"at":"2026-11-02T01:30:00+01:00","job":"fixtures/refresh","status":"retry","owner":"rook","error":"upstream 503"}',
  '{"at":"2026-11-02T01:31:00+01:00","job":"fixtures/refresh","status":"retry","owner":"rook","error":"upstream 503"}',
  '{"at":"2026-11-02T01:33:00+01:00","job":"fixtures/refresh","status":"retry","owner":"rook","error":"upstream 503"}',
  '{"at":"2026-11-02T01:37:00+01:00","job":"fixtures/refresh","status":"ok","owner":"rook"}',
  '{"at":"2026-11-02T04:00:01+01:00","job":"notes/backup","status":"fail","owner":"lane-07","error":"quota exceeded"}',
  '{"at":"2026-11-02T05:41:09+01:00","job":"digest/render","status":"ok","owner":null}',
  '{"at":"2026-11-02T05:59:58+01:00","job":"lane/sy',
  '',
].join('\n');

const BAD_LINE_LOG = [
  '{"at":"2026-11-03T23:00:00+01:00","job":"lane/sync","status":"ok","owner":"rook"}',
  'this is not json',
  '{"at":"2026-11-03T23:10:00+01:00","job":"notes/backup","status":"fail","owner":"lane-07","error":"quota exceeded"}',
  '',
].join('\n');

function writeTempRuns(): string {
  const runsDir = mkdtempSync(join(tmpdir(), 'rig-runs-'));
  writeFileSync(join(runsDir, `${FIXTURE_NIGHT}.jsonl`), FIXTURE_LOG);
  writeFileSync(join(runsDir, `${EMPTY_NIGHT}.jsonl`), '');
  writeFileSync(join(runsDir, `${BAD_LINE_NIGHT}.jsonl`), BAD_LINE_LOG);
  return runsDir;
}

function configFor(runsDir: string): RigConfig {
  return {
    adapter: 'shim',
    installed: '2026-10-29T14:06:00+01:00',
    beatEverySeconds: 60,
    runsDir,
  };
}

function jobsFromPage(html: string): string[] {
  const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
  return [...body.matchAll(/<tr[^>]*>\s*<td>([^<]+)<\/td>/g)].map((match) => match[1]);
}

const runsDir = writeTempRuns();
const app = createApp(configFor(runsDir));

describe('digest routes', () => {
  it('returns 200 for a night that exists', async () => {
    const page = await app.request(`/digest/${FIXTURE_NIGHT}`);
    const json = await app.request(`/api/digest/${FIXTURE_NIGHT}`);
    expect(page.status).toBe(200);
    expect(json.status).toBe(200);
    expect(await page.text()).toContain(`digest · ${FIXTURE_NIGHT}`);
    const body = (await json.json()) as NightDigest;
    expect(body.night).toBe(FIXTURE_NIGHT);
    expect(body.rows.length).toBeGreaterThan(0);
  });

  it('returns 404 for a night with no file', async () => {
    const page = await app.request(`/digest/${MISSING_NIGHT}`);
    const json = await app.request(`/api/digest/${MISSING_NIGHT}`);
    expect(page.status).toBe(404);
    expect(json.status).toBe(404);
    expect(await json.json()).toEqual({ error: 'night not found' });
  });

  it('renders the empty night', async () => {
    const page = await app.request(`/digest/${EMPTY_NIGHT}`);
    const json = await app.request(`/api/digest/${EMPTY_NIGHT}`);
    const html = await page.text();
    const body = (await json.json()) as NightDigest;
    expect(page.status).toBe(200);
    expect(json.status).toBe(200);
    expect(html).toContain('nothing ran');
    expect(html).not.toContain('<table>');
    expect(body).toEqual({ night: EMPTY_NIGHT, rows: [], badLines: 0 });
  });

  it('renders a night with a bad line', async () => {
    const page = await app.request(`/digest/${BAD_LINE_NIGHT}`);
    const json = await app.request(`/api/digest/${BAD_LINE_NIGHT}`);
    const html = await page.text();
    const body = (await json.json()) as NightDigest;
    expect(page.status).toBe(200);
    expect(json.status).toBe(200);
    expect(html).toContain('lane/sync');
    expect(html).toContain('notes/backup');
    expect(body.badLines).toBe(1);
    expect(body.rows.map((row) => row.job)).toEqual(['lane/sync', 'notes/backup']);
  });

  it('lists the same jobs in the same order on the page and in JSON', async () => {
    const page = await app.request(`/digest/${FIXTURE_NIGHT}`);
    const json = await app.request(`/api/digest/${FIXTURE_NIGHT}`);
    const html = await page.text();
    const body = (await json.json()) as NightDigest;
    const pageJobs = jobsFromPage(html);
    const jsonJobs = body.rows.map((row) => row.job);
    expect(page.status).toBe(200);
    expect(json.status).toBe(200);
    expect(pageJobs).toEqual([
      'digest/render',
      'fixtures/refresh',
      'lane/sync',
      'notes/backup',
      'rig/rotate-logs',
    ]);
    expect(jsonJobs).toEqual(pageJobs);
    expect(body.badLines).toBe(1);
  });
});
