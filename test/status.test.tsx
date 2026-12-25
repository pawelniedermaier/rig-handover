import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const config = { adapter: 'shim', installed: '2026-10-29T14:06:00+01:00', beatEverySeconds: 60, runsDir: 'runs' };

describe('status board', () => {
  it('shows the lane banner and the nights on disk', async () => {
    process.env.LANE_MARKER = 'TEST-MARKER';
    const res = await createApp(config).request('/');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain('TEST-MARKER');
    expect(html).toContain('2026-10-28');
    expect(html).toContain('/digest/2026-10-27');
    expect(html).toContain('/digest/2026-10-28');
  });

  it('links each night on disk to a digest that renders', async () => {
    const app = createApp(config);
    const board = await (await app.request('/')).text();
    expect(board).toContain('href="/digest/2026-10-27"');
    expect(board).toContain('href="/digest/2026-10-28"');
    const first = await app.request('/digest/2026-10-27');
    const second = await app.request('/digest/2026-10-28');
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
  });

  it('health answers with the lane id', async () => {
    const res = await createApp(config).request('/health');
    expect(await res.json()).toEqual({ ok: true, lane: 'lane-07' });
  });
});
