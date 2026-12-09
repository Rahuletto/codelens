# Server-side AI Marban key — backend work log

## Objective
Move the AI Marban API key out of the Vite browser bundle and into a Cloudflare Worker secret (`AI_MARBAN_API_KEY` on Worker `codelens`). No deploy, no secret value handling.

## Root cause (pre-established, not re-audited)
- `src/utils/analyzeCode.ts:31` and `src/utils/vulnerabilityScanner.ts:31` read `import.meta.env.VITE_AI_MARBAN_API_KEY`. Vite inlines `VITE_*` at build time into the client bundle, so the key is publicly readable in `dist/assets/index-*.js` (live bundle `index-ChapU2Pc.js` confirmed: key compiled to `void 0` when unsupplied, plus the "set VITE_..." console error).
- Both utils create `@ai-sdk/openai-compatible` clients with that key, which adds `Authorization: Bearer <key>` to same-origin `/api/ai/v1/chat/completions`.
- `worker.ts` proxies `/api/ai/v1/*` to `https://ai.marban.lol/v1/*`, forwarding the client `Authorization` header and reading no secret. Upstream requires `Authorization: Bearer <ROUTER_API_KEY>`.
- `wrangler secret list --name codelens` = `[]`. Other Workers `sloth` and `cvbuildr` already have `AI_MARBAN_API_KEY`; do not touch.

## Plan
1. `worker.ts`: read `env.AI_MARBAN_API_KEY`, delete any client `Authorization`, set server-side bearer. Add missing-secret guard.
2. Both utils: remove `import.meta.env` read, missing-key error, and client `apiKey`; keep same-origin baseURL.
3. `.dev.vars.example`, `README.md`, `MIGRATION_NOTES.md`: name-only server-side secret + `wrangler secret put AI_MARBAN_API_KEY --name codelens`.
4. Build/lint/typecheck, scan rebuilt bundle for names/patterns only (never print values).
5. Local commit on `fix/server-side-ai-key`, push, open PR to main if checks pass. No deploy, no secret set.

## Changed files
- `worker.ts` — Env gains `AI_MARBAN_API_KEY`; strip client `Authorization`, inject server-side bearer; 503 on missing secret; CORS allows `content-type` only; comments updated.
- `src/utils/analyzeCode.ts` — removed `import.meta.env` key read, missing-key console error, and provider `apiKey`; no client bearer.
- `src/utils/vulnerabilityScanner.ts` — same as above.
- `vite.config.ts` — dev/preview parity: Node-only `loadEnv` of non-`VITE_` key injected by local proxy (never bundled).
- `.dev.vars.example` — `AI_MARBAN_API_KEY=not-configured` (name/placeholder only).
- `README.md` — server-side secret setup + `wrangler secret put AI_MARBAN_API_KEY --name codelens`, dev/preview notes.
- `MIGRATION_NOTES.md` — appended additive "Server-side AI key (2026-12-08...)" section.
- `AGENT_RESULT-server-side-key.md` — this log.

No values, no deploy, no `wrangler secret put` executed.

## Commands + exit codes (run in /tmp/opencode/codelens-audit)
- `bun run build` — exit 0 (vite 6.4.6; `dist/assets/index-iAS6chfS.js`, 773.79 kB).
- `bun run typecheck` (`tsc --noEmit -p tsconfig.json`) — exit 0.
- `bun run lint` (`oxlint`) — exit 0; 12 pre-existing warnings in `src/**` (none in changed files after rename of the dev-proxy `rewrite` param).
- `./node_modules/.bin/tsc --noEmit --target ES2022 --lib ES2022,DOM --module ESNext --moduleResolution bundler --skipLibCheck worker.ts` — exit 0.
- `./node_modules/.bin/wrangler deploy --dry-run --name codelens-dryrun-check` — exit 0 (assets + Worker bundle, no upload).
- `node /tmp/opencode/codelens-worker-check.mjs` — exit 0; booleans only: proxyStatus 200, injectedServerKey true, clientKeyStripped true, bodyForwarded true, corsAllowsContentTypeOnly true, missingSecretStatus 503, assetsUntouched true. Placeholder string only, no real key used.
- `bun run format:check` — exit 1 (pre-existing: baseline HEAD fails on 74 files; unchanged behaviour by this patch; changed source files were already unformatted at HEAD). Not a gate in CI.
- `./node_modules/.bin/wrangler secret list --name codelens` — exit 0; names only: `AI_MARBAN_API_KEY` present (set by operator). Value never read or printed.

## Bundle verification (names/patterns only)
`node /tmp/opencode/codelens-bundle-scan.mjs` — exit 0:
`{"jsFiles":1,"filesWithViteName":0,"filesWithMissingKeyMessage":0,"filesWithLiteralBearerToken":0,"filesWithLiteralApiKeyValue":0}`, `BUNDLE_CLEAN=true`. No value was read or printed.

## PR URL / blocker
- Commit: `d4f06ea` on `fix/server-side-ai-key`, pushed to `origin`.
- PR: https://github.com/Rahuletto/codelens/pull/51 (base `main`).
- No deploy performed; no secret set by this agent; no other Worker touched.
- `bun run format:check` is failing at baseline HEAD too (74 files); not introduced by this patch and not a CI gate. Everything else passes.
- Handoff: operator to build + deploy; this patch does not deploy.
