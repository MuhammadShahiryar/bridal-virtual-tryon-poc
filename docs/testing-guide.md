# Running and testing the bridal demo

Use this guide from the repository root with Node 24 and pnpm 10.30.3. The [operations guide](operations.md) contains first-time setup, all eight image paths, environment variables, architecture, live configuration and deployment instructions. No database or separate backend service is needed.

For a nontechnical walkthrough of photographs, account/key setup, spending approval and protected hosting, start with the [beginner setup guide](beginner-setup-guide.md).

Four downloaded sample inputs are included; the people are fictional AI-generated adults. See [image sources and limitations](demo-image-sources.md). For a local visual check, the `01` person and garment cards should display images, the two included people should be labeled **AI-generated adult**, and the footer's **Sample image sources & licenses** link should open the credits. The four optional `02` slots retain illustrations. Mock generation still returns the labeled simulation illustration, not a try-on photo.

## Start a safe local demonstration

After installing dependencies and creating `.env.local` only if missing:

```bash
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev
```

Open <http://localhost:3000>. This shell command overrides any saved live configuration for that process. No key, credits or approved sample files are needed. Stop with Ctrl+C. To use a different development port:

```bash
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev --port 3001
```

The UI and API share that port. Use the same submitting browser and origin for status/download requests because they require temporary HttpOnly job cookies. Reloading the page clears its in-memory selection/result state; there is no history/recovery UI.

## Automated validation

Install dependencies first. Run these commands in order; the build must finish before browser tests start:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Expected current results: lint/types/build exit successfully, Vitest reports **138 passing tests in 10 files**, and Playwright reports **8 passing tests** across `desktop` and `mobile`. Counts may change as tests are added. No test validates AI realism or actual fit, and no automated test uses real provider credits.

Browser installation is a one-time setup per browser revision/cache; repeat it after a Playwright upgrade. Linux hosts may also require system libraries:

```bash
pnpm exec playwright install --with-deps chromium
```

That command may need system installation permissions. On macOS, the regular `install chromium` command is sufficient in the validated environment.

Playwright starts its own built app at <http://localhost:3100> in mock mode with an empty key and tears it down afterward. Leave port 3100 free; do not manually start a second server there. An existing development server on port 3000 can remain running. E2E does not rebuild the application, so rebuild after source changes. Browser screenshots/traces are disabled; automatic artifacts must not capture future real-person samples.

To mirror CI, run the validation sequence above. The workflow also installs Chromium's Linux dependencies. Remote GitHub Actions has not been run because the code has not been pushed during implementation.

## Focused tests and debugging

```bash
# Interactive unit/component/API tests.
pnpm test:watch

# A single test file or a named behavior.
pnpm test src/test/polling.test.tsx
pnpm test --testNamePattern='does not retry'

# Inspect available browser tests without starting the app or generating anything.
pnpm exec playwright test --list

# Run just one viewport project against the built mock app.
pnpm test:e2e --project=desktop
pnpm test:e2e --project=mobile

# Watch Chromium locally or inspect one test step by step.
pnpm test:e2e --project=desktop --headed
pnpm test:e2e --project=desktop --debug
```

Headed/debug modes require a graphical desktop. All browser-test commands still use the mock server from `playwright.config.ts`; they do not use an independently running live server. If a browser test fails, check the terminal output and ignored `test-results/` error context. Do not publish any future private sample information from local diagnostics.

The test suite covers model routing for all 16 catalog combinations, official SDK serialization with a mocked transport, no-retry submission behavior, schemas, image/path checks, safe URLs, session tickets, cookie bounds, stale-mode protection, status states and mismatches, UI selection, polling cleanup/timeout/recheck, download errors and lifecycle, and desktop/mobile completion.

## Manual mock acceptance checklist

1. Open the page and confirm **Prototype**, **MOCK MODE** and the no-charge simulation wording are visible. With no real sample files, all eight slots should use labeled illustrations without broken images.
2. Select each full-body and portrait card. The selected state and summary must update. Full-body selection describes **Virtual Try-On**; portraits describe a newly generated **AI Bridal Look Preview** and explicitly say body shape, pose and background are not preserved.
3. Switch **All outfits**, **Western** and **South Asian**. Cards match the filter, and the selection switches to a visible outfit when needed. Return to All and select each outfit.
4. Click **Simulate Preview** once. While the job runs, the generation button and selectors are disabled. No inference percentage is invented; intermediate states can be skipped between polls.
5. After completion, confirm **Mock preview — not generated by AI** and the illustration are shown. The result must name the original person/outfit pair.
6. Change the next selection. The completed result must keep its original labels until a new simulation is submitted. Simulate again with the other photo type.
7. Choose **Save mock illustration**. An SVG file named `bridal-mock-preview.svg` should download. **Open full-size** opens the illustration in another tab. A mock result has no genuine AI before/after slider.
8. Check at narrow mobile width and desktop width: no horizontal overflow, outfits remain fully visible, and the preview stacks below selection on mobile. Use Tab/Shift+Tab and Enter/Space to select controls; selected buttons have pressed state and visible focus.
9. Confirm `/api/health` returns `{"ok":true,"service":"bridal-virtual-tryon-poc"}` without revealing configuration.
10. For simulated status failures, the automated browser recovery test confirms **Retry Checking Status** uses the existing prediction, keeps selectors locked while paused and never submits another job. **Leave this preview** discards the on-page job state and unlocks selection; it does not cancel/refund upstream work.
11. The automated tests inject missing/expired/tampered sessions, transient and non-JSON responses, image failures, unsafe URLs, large/empty downloads and mode changes. Missing live assets or keys must produce controlled errors, never a fabricated live result.

The expected real-result checks require separately authorized live tests: full-body uses a keyboard-accessible original/result slider, while portrait results use distinct **Face reference** and **AI-generated bridal look** panels. Mock success does not establish these models' visual quality.

## Safe mock API smoke test

Keep the explicitly forced mock development server running on port 3000 in another terminal. These macOS/Linux/WSL shell examples never submit in live mode: `X-TryOn-Mode: mock` is required and the server rejects a mismatch before any provider call. Adjust every URL and the Origin header together if using another port.

```bash
curl --fail-with-body --silent --show-error http://localhost:3000/api/health

# Keep cookies and response files outside Git in a private temporary directory.
tryon_smoke_dir=$(mktemp -d)
curl --fail-with-body --silent --show-error \
  --request POST http://localhost:3000/api/try-on \
  --header 'Origin: http://localhost:3000' \
  --header 'Content-Type: application/json' \
  --header 'X-TryOn-Mode: mock' \
  --cookie-jar "$tryon_smoke_dir/cookies.txt" \
  --data '{"personId":"person-full-01","dressId":"dress-western-01"}' \
  --output "$tryon_smoke_dir/submission.json"

cat "$tryon_smoke_dir/submission.json"
tryon_prediction_id=$(node -p 'JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")).predictionId' "$tryon_smoke_dir/submission.json")

# The mock completes after roughly six seconds; waiting does not submit another job.
sleep 7
curl --fail-with-body --silent --show-error \
  --cookie "$tryon_smoke_dir/cookies.txt" \
  "http://localhost:3000/api/try-on/$tryon_prediction_id"

curl --fail-with-body --silent --show-error \
  --cookie "$tryon_smoke_dir/cookies.txt" \
  "http://localhost:3000/api/try-on/$tryon_prediction_id/download" \
  --output "$tryon_smoke_dir/bridal-mock-preview.svg"
```

Submission should return HTTP 202 with `isMock: true` and a prediction ID; completed status returns the fixed local illustration path. If the submit command fails, stop and resolve the reported error before running subsequent commands. If the result is still processing, recheck the same ID. Omitting cookies from a status/download request should return HTTP 401. The downloaded illustration and cookie file are under the temporary directory printed by `printf '%s\n' "$tryon_smoke_dir"`; remove that directory when finished. No API key belongs in these commands.

## Before any real AI test

Read the [live setup](operations.md#enable-live-mode-only-when-authorized) and [quality log](quality-test-results.md). Provide consented adult-person/outfit images, private credentials/credits and a strong signing secret, then obtain explicit paid-test approval. Use development mode locally for approved live tests; production live mode additionally requires verified platform protection and its attestation. Reload browser tabs after changing modes.

Run T01 first, then T02, then portraits only within the approved budget. Record actual time, credits, outcome and human quality observations. Never infer garment-fit accuracy from a successful response. Deployment, purchases, pushing code and the remaining paid matrix require separate owner authorization.
