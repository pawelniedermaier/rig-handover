import { displayOrDash } from '../digest/display-or-dash.js';
import { isEmptyNight } from '../digest/is-empty-night.js';
import { isWarnRow } from '../digest/is-warn-row.js';
import { sortRowsByJob } from '../digest/sort-rows.js';
import type { DigestRow, NightDigest } from '../digest/types.js';

function DigestRowView({ row }: { row: DigestRow }) {
  return (
    <tr class={isWarnRow(row) ? 'warn' : undefined}>
      <td>{row.job}</td>
      <td>{displayOrDash(row.owner)}</td>
      <td>{row.runs}</td>
      <td>{row.retries}</td>
      <td>{row.lastStatus}</td>
      <td>{displayOrDash(row.lastError)}</td>
      <td>{row.firstAt}</td>
      <td>{row.lastAt}</td>
    </tr>
  );
}

export function DigestPage({ digest }: { digest: NightDigest }) {
  if (isEmptyNight(digest)) {
    return (
      <>
        <h1>digest · {digest.night}</h1>
        <p>nothing ran</p>
      </>
    );
  }
  const rows = sortRowsByJob(digest.rows);
  return (
    <>
      <h1>digest · {digest.night}</h1>
      <table>
        <thead>
          <tr>
            <th>job</th>
            <th>owner</th>
            <th>runs</th>
            <th>retries</th>
            <th>last status</th>
            <th>last error</th>
            <th>first time</th>
            <th>last time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <DigestRowView row={row} />
          ))}
        </tbody>
      </table>
    </>
  );
}
