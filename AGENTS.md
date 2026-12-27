# rig

The lane's resident service: keeps a heartbeat, serves the status board, reads the night's run
log. Hono + JSX, rendered on the server, Node 22+.

Read first: `docs/vision.md`, `docs/styleguide.md`. Decisions: `docs/adr/`.

## Commands

- `pnpm dev` / `pnpm start`: serves on `PORT` (8787). Needs `.env` (copy `.env.example`).
- `pnpm test`: vitest. `pnpm typecheck`: tsc.
- `pnpm verify`: typecheck, then test.

## How work moves here

1. A feature starts as a plan: `plan.md` at the root (one at a time). Finished plans live in
   `docs/plans/done/`.
2. The plan is split into GitHub issues: skill `plan-to-issues` (`.agents/skills/`). A human
   reviews the split before anything is published. GitHub issues out of reach: files in
   `docs/issues/` (ADR 0004).
3. Issues are worked by workers, one issue per worker, each on its own branch or worktree.
   Pick the model per issue: the strongest for logic, a cheaper one for views and tests.
4. A worker closes its issue with a closing comment, exactly this shape:

   ```
   done: <what changed, one line>
   worker: <harness> · <model> · <effort>
   commit: <sha or "none">
   ```

5. An issue is closed only when its "Done when" holds. If it can't hold yet, leave it open and
   say what it waits on.

## Skills

Shared skills live in `.agents/skills/`, one folder each, `SKILL.md` inside. That folder is the
one source for every harness on the team. If yours loads skills from somewhere else, point it
here (a link or a config entry). Don't copy: copies drift.

The external harness [`pawelniedermaier/agent-setup`](https://github.com/pawelniedermaier/agent-setup)
is a read-only reference for Cursor install, hooks, and shared wiring. Do not modify that repo
from this project, and do not copy its files here. Project skills stay in `.agents/skills/`.

## Rules

- Never commit `.env`, tokens or previews.
- Don't touch `runs/`: those are real nights, read-only fixtures.
- No client JS (ADR 0001).
- Secrets stay local: `.env` is gitignored (copy `.env.example`). Production env vars and tokens
  live only in Vercel or Cloudflare, never in the repo, commits, issues, or pull requests.
- Commit authorship is split. Paweł Niedermaier (manual commits and merges) uses `user.name`
  `P Niedermaier` and his verified GitHub / Vercel `user.email`. Bots, Cloud Agent, and CI use a
  distinct bot `user.name` (for example `Grok 4.7 (Bot)`, `Composer 2.5 (Bot)`, `Repo Pawel (Bot)`)
  and Paweł's verified GitHub / Vercel `user.email` (`sortownik@gmail.com`). Bots NEVER commit with
  Paweł's name (`Paweł Niedermaier` / `P Niedermaier`). Bots NEVER use an invalid or unverified
  email such as `bot@pawelniedermaier` (it blocks Vercel Preview). Bot `user.email` must be
  `sortownik@gmail.com` so Vercel recognizes the commit author and allows Preview and production
  deploys automatically.
- Model budget: use the Cursor Models pool by default. Ask Paweł before using Other Models.
  Log bot runs and model cost in the pull request (see `.github/PULL_REQUEST_TEMPLATE.md`).
- Single writer: one worker owns an issue and its branch. Do not push over another worker's
  branch without coordinating. Nothing merges to `main` without Paweł Niedermaier's explicit
  approval.
