# Operations guide

Detailed setup, configuration, API, security and deployment notes. For the overview, see the [README](../README.md).

A standalone, controlled bridal-fashion proof of concept built with Next.js App Router, React, TypeScript, Tailwind CSS and the official FASHN SDK. The frontend and Node.js REST handlers live in one application. There is no database, upload service, camera, login system or permanent result storage.

The original [implementation plan](../BRIDAL_VIRTUAL_TRYON_CODEX_IMPLEMENTATION_PLAN.md) is retained unchanged.

Documentation:

- [Beginner setup guide](beginner-setup-guide.md): step-by-step photographs, FASHN account/credits/key, paid-test approval and protected Vercel deployment.
- [Run locally](#run-locally): prerequisites, setup and local URLs.
- [Command reference](#command-reference): every package script and optional checks.
- [Testing guide](testing-guide.md): manual smoke test, focused tests, browser debugging and safe mock API examples.
- [Asset manifest](#add-approved-images), [live configuration](#enable-live-mode-only-when-authorized), [API contract](#api), and [deployment](#vercel-deployment--manual-permission-required).
- [Included image sources](demo-image-sources.md): four downloaded sample inputs, credits, licenses and quality limitations.
- [AI provider comparison](ai-provider-comparison.md): FASHN alternatives, published pricing, capabilities, privacy, limitations and a proposed evaluation process.
- [Implementation report](implementation-status.md): actual validation results, review fixes and remaining requirements.
- [Live quality log](quality-test-results.md): T01–T16 matrix and human scoring template; live tests have not run.

## Run locally

Use Node **24** (see `.nvmrc`) and pnpm **10.30.3**. Run commands from the repository root. If you use nvm, `nvm install` installs the major version from `.nvmrc`, then `nvm use` selects it. If Node 24 is already active, nvm is not required. If pnpm is missing, install the pinned version with `npm install --global pnpm@10.30.3` using your usual Node installation permissions.

```bash
cd /path/to/bridal-virtual-tryon-poc
node --version
pnpm --version
pnpm install --frozen-lockfile

# Create local configuration only when it does not exist; preserve existing secrets.
if [ ! -f .env.local ]; then
  cp .env.example .env.local
fi

# Explicitly force a no-charge local demonstration, even if .env.local uses live mode.
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev
```

Open <http://localhost:3000>. These examples use a macOS/Linux/WSL shell. No separate backend process, database, migrations or seed command is needed. Stop the server with **Ctrl+C**. If port 3000 is occupied, use `TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev --port 3001` and open the URL printed by Next.js.

The default is **mock mode**, with no API key or photos required. Select a person and an outfit, then choose **Simulate Preview**. A short simulated progression ends with a labeled, non-photographic illustration. Polling may skip intermediate provider states. You can download the illustration to exercise the saving flow. It is never presented as an AI result.

For a production-mode local preview:

```bash
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm start
```

Startup, page loads, health checks, builds and tests never generate predictions. Live submission requires a deliberate button click after configuration.

### Configuration reference

| Variable | Default / requirement | Purpose |
| --- | --- | --- |
| `TRYON_PROVIDER_MODE` | `mock` when unset; only `mock` or `live` | Selects the server provider; invalid values fail closed |
| `FASHN_API_KEY` | Empty in mock mode; required in live mode | Private server-side provider credential |
| `DEMO_SESSION_SECRET` | Optional in mock mode; at least 32 characters in live mode | Signs temporary job authorization; keep stable across deployed instances |
| `DEMO_DEPLOYMENT_PROTECTED` | `false` in the example; must equal `true` for production live mode | Operator attestation after actual platform protection is verified; does not configure protection |

Shell environment values override `.env.local`, so the explicit mock commands above remain non-billable without editing private configuration. Restart the server after changing configuration and reload open browser tabs. Never copy `.env.example` over a populated `.env.local` or commit the latter.

## Command reference

| Command | What it does / prerequisites |
| --- | --- |
| `pnpm install --frozen-lockfile` | Installs exact locked dependencies; requires Node 24 and network access on the first install |
| `pnpm dev` | Starts development frontend and API together; reads local environment configuration |
| `pnpm build` | Builds the production app; does not generate predictions |
| `pnpm start` | Serves an existing production build; rebuild after source changes |
| `pnpm lint` | Checks application, configuration and test code with ESLint |
| `pnpm typecheck` | Generates Next route types, then runs TypeScript without emitting JavaScript |
| `pnpm test` | Runs all unit, component, API and mocked SDK tests once |
| `pnpm test:watch` | Starts Vitest watch mode; stop with Ctrl+C |
| `pnpm exec playwright install chromium` | Downloads the browser used for E2E tests; not an AI call |
| `pnpm test:e2e` | Starts/stops its own mock production server on port 3100 and runs desktop/mobile Chromium tests; build and install Chromium first |
| `pnpm audit --prod` | Optional network check for known production dependency advisories; not an application test |

Use the explicit mock environment shown above for local demonstrations. Vitest and Playwright already force mock mode and clear the real key. See the [testing guide](testing-guide.md) for runnable test sequences and expected behavior.

## What is implemented

- Eight typed catalog slots, person selection, Western/South Asian filters, graceful illustrative fallbacks, validated asset readiness.
- Full-body **Virtual Try-On** using `tryon-max`, `model_image` and `product_image`.
- Portrait **AI Bridal Look Preview** using `product-to-model`, `face_reference`, `match_reference`, category-specific full-length prompts and `3:4` framing.
- Explicit `fast`, `1k`, one image, PNG output for both models. No public parameter overrides or advanced quality controls.
- Quick job submission, independent status polling, queued/processing/completed/error feedback, bounded retries and rechecking an existing job after timeout.
- Session-bound status/download endpoints, same-origin submissions, strict bounded JSON, fixed-path image loading and exact output-host validation.
- Full-body keyboard-accessible comparison slider; portrait face-reference/new-image comparison; full-size link and bounded download proxy with expiry handling.
- Responsive ivory, wine and antique-gold interface, accessible selection state, keyboard focus and live announcements, reduced-motion support.
- Unit/component/API tests, desktop/mobile Playwright flows and GitHub Actions validation without credits.

## Project layout

| Location | Responsibility |
| --- | --- |
| `src/app/` | Page/layout, global styles and Node.js REST route handlers under `api/` |
| `src/components/catalog/` | Person/outfit selection, collection filters and selection summary |
| `src/components/tryon/` | Workspace, polling hook, progress, result, comparison and download events |
| `src/lib/ai/` | Provider selection, live SDK client, workflow inputs/prompts and stateless mock provider |
| `src/lib/assets/` and `src/lib/security/` | Fixed catalog file validation, trusted output URLs, origin/body guards and signed job tickets |
| `src/types/tryon.ts` and `src/lib/catalog.ts` | Shared TypeScript/Zod contracts and the fixed eight-slot catalog |
| `src/test/` and `e2e/` | Vitest unit/component/API/transport tests and Playwright browser flows |
| `public/demo/` | Approved non-private sample files and non-photographic placeholders |
| `docs/` and `.github/workflows/ci.yml` | Operator testing guide, implementation/quality logs and automated validation workflow |

Browser components call this app's REST handlers; they never import the private SDK client or read provider credentials. All catalog file loading and provider calls remain on the server.

## Add approved images

Four downloaded inputs are included: a fictional AI-generated full-body adult, a fictional adult portrait, a historical Western wedding gown and a red bridal lehenga on mannequins. Their sources, licenses and limitations are documented in [Included image sources](demo-image-sources.md), with public attribution at `/demo/image-credits.txt`. These are sample inputs, not app-generated results. The four `02` slots still use illustration fallbacks.

Additional identifiable-person photographs must show consented **adults**, with permission for AI processing and intended display; garment images need appropriate usage rights. All files under `public/` are publicly fetchable unless the hosting platform protects them. Never add private customer images, unconsented faces or sensitive images.

| Catalog ID | Required file | Type |
| --- | --- | --- |
| `person-full-01` | `public/demo/people/fullbody-01.png` | Included fictional full-body adult |
| `person-full-02` | `public/demo/people/fullbody-02.jpg` | Full-body adult |
| `person-portrait-01` | `public/demo/people/portrait-01.jpg` | Included fictional adult portrait |
| `person-portrait-02` | `public/demo/people/portrait-02.jpg` | Adult portrait / upper body |
| `dress-western-01` | `public/demo/dresses/western-gown-01.jpg` | Included historical Western gown |
| `dress-western-02` | `public/demo/dresses/western-gown-02.jpg` | Detailed Western gown |
| `dress-south-asian-01` | `public/demo/dresses/south-asian-lehenga-01.jpg` | Included complete lehenga set |
| `dress-south-asian-02` | `public/demo/dresses/south-asian-lehenga-02.jpg` | Complete bridal ensemble |

The first full-body slot uses PNG; the other slots use JPEG. Renaming PNG bytes to `.jpg` is rejected. To change formats, update the corresponding fixed path in `src/lib/catalog.ts`. No path or URL can be supplied by the browser. Inputs are limited to **10 MiB each**, validated by extension and file signature, and prevented from escaping `public/demo` through traversal or symlinks. These checks do not replace a full image decoder; corrupt files with valid signatures may still fail upstream.

Use sharp, well-lit, adequately sized source images. Full-body photos should show the whole standing person with minimal occlusion; portraits should clearly show the face. Product images should show the entire gown or coordinated blouse/skirt/dupatta, including the hem. Avoid filters, severe crops, watermarks and hands/hair obscuring key details. Originals retain their aspect ratio in the UI.

The page checks readiness on each load using file metadata and at most 12 signature bytes per image; it reads and base64-encodes full files only for a live submission. Reload after adding/replacing samples. Missing/invalid slots remain selectable for mock demonstrations, but a missing live pair disables generation and is independently rejected server-side before `predictions.run()`.

## Enable live mode only when authorized

The implementation has **not** been validated against paid generation. No genuine AI output is included.

1. Add approved images for the intended test pair.
2. Obtain an API key and credits from the [FASHN dashboard](https://app.fashn.ai/). Account setup and purchases are owner actions.
3. Generate a private signing secret with `openssl rand -hex 32` and configure `.env.local`:

```dotenv
TRYON_PROVIDER_MODE=live
FASHN_API_KEY=your_private_key
DEMO_SESSION_SECRET=your_private_random_secret_at_least_32_characters
DEMO_DEPLOYMENT_PROTECTED=false
```

4. Restart `pnpm dev`. Review the selected workflow and paid-credit notice.
5. Obtain the owner's explicit permission before anyone clicks a generation button. Begin with T01, then T02 and the portrait tests.

Never put the API key or signing secret in a `NEXT_PUBLIC_` variable. `.env.local` is ignored by Git; `.env.example` contains safe empty values. Missing live configuration produces an explicit error, never a fake fallback result. Unknown provider modes also fail closed.

`DEMO_DEPLOYMENT_PROTECTED=true` is an **operator attestation**, not an authentication mechanism. Production-mode live requests are blocked until it is set, including `pnpm start` with live mode. Set it only after platform deployment protection has actually been verified. Keep mock mode for local production-build smoke tests. Do not claim that setting an environment variable protects a deployment.

### SDK compatibility decision

Installed `fashn@0.15.0` supports `predictions.run()` and `predictions.status(id)` as required. Its generated types omit `fast` for Try-On Max and omit `face_reference` / `face_reference_mode` for Product to Model, despite their presence in the [current Try-On Max documentation](https://docs.fashn.ai/api-reference/tryon-max) and [Product to Model documentation](https://docs.fashn.ai/api-reference/product-to-model).

`src/lib/ai/fashn-provider.ts` extends only these documented fields and isolates one compatibility assertion at the SDK boundary. Requests still use the official SDK and its normal serialization. Mocked SDK tests assert the actual outgoing parameters for all 16 combinations. This is **not** evidence of successful live generation. Recheck this discrepancy before the first approved live request or when upgrading the SDK. We do not silently switch to a more expensive quality tier or send portraits as `model_image`.

The client is created lazily with `maxRetries: 0` and a 25-second request timeout. Ambiguous submission/network failures are not automatically retried, because repeating a POST can spend credits twice. If no prediction ID was received, ask the operator to inspect the provider dashboard before resubmitting.

## Workflows and limitations

**Full-body / Virtual Try-On:** attempts to transfer the outfit while retaining the original person, pose and background. Identity, anatomy, embroidery and garment layering can change. The comparison slider compares a genuine live result with its original photograph.

**Portrait / AI Bridal Look Preview:** creates a new fashion image guided by the face reference. It does not preserve or reconstruct actual body shape, body measurements, pose or background. Face resemblance may vary. The result uses distinct **Face reference** and **AI-generated bridal look** labels.

Neither workflow predicts fit, sizing, physical garment dimensions or tailoring accuracy. Heavy South Asian embroidery, multi-piece composition and dupatta placement need human evaluation. Provider models are currently documented as preview services and can change. Consult [current model documentation](https://docs.fashn.ai/api-reference/tryon-max) before a paid demonstration.

The app does not persist original images or results beyond the approved static catalog. Live result URLs are checked against **HTTPS `cdn.fashn.ai` and `media.fashn.ai` only**, and may expire after about three days. Save approved outputs before expiry. FASHN's own retention and processing policies apply to submitted images; review the provider's [data retention and privacy documentation](https://docs.fashn.ai/api-overview/data-retention-privacy) before using identifiable subjects. There is no telemetry containing images, faces, data URIs or keys.

## API

All AI endpoints use the Node.js runtime and `Cache-Control: no-store, private`.

| Endpoint | Behavior |
| --- | --- |
| `GET /api/health` | `{ "ok": true, "service": "bridal-virtual-tryon-poc" }`; discloses no configuration |
| `POST /api/try-on` | Same-origin JSON `{ "personId": "person-full-01", "dressId": "dress-western-01" }` with `X-TryOn-Mode: mock` (or `live` matching the page/server); returns 202 with prediction ID, mode, `starting`, `isMock`, plus HttpOnly cookies |
| `GET /api/try-on/{id}` | Minimal typed status, image URL/error and `isMock`; requires the signed job cookie issued to the submitting browser |
| `GET /api/try-on/{id}/download` | Requires the same cookie; obtains completed status, validates output, fetches without redirects and returns an attachment |

Errors use `{ "error": { "code": "ASSET_MISSING", "message": "..." } }`. The submission accepts only catalog IDs and rejects extra fields, non-JSON bodies, cross-origin/missing-origin requests and actual streamed bodies over 1 KiB. No open CORS is enabled. Submission requires `X-TryOn-Mode` to match the current server mode. A stale mock page is rejected with `409 MODE_CHANGED` before provider submission if an operator has switched to live mode; it cannot silently incur a paid generation.

Job cookies expire after three days and are HttpOnly, SameSite Strict and Secure in production. At most six job tickets are retained to prevent cookie-header growth during repeated demos; older job access is dropped. This is temporary access, not user history. Signed authorization avoids a database or process-local prediction ownership map. Keep `DEMO_SESSION_SECRET` stable across deployed instances; rotating it invalidates prior job access. The UI snapshots both selected IDs and labels each result with its original person/outfit, locks selectors during processing, polls every 3 seconds for about 3.5 minutes, backs off transient status errors and preserves the prediction ID when polling pauses. **Retry Checking Status** never submits a new generation. Unmounting aborts client requests/timers; it does not cancel/refund provider work.

The download proxy has a 15-second upstream image timeout and a 20 MiB hard cap, rejects redirects and user-supplied URL parameters, and allows PNG/JPEG/WebP responses. It buffers the bounded upstream stream before sending the attachment so oversized/expired results can return a useful error. The bounded chunks and assembled buffer can briefly coexist, using roughly twice the image size per simultaneous download. The route allows 60 seconds for the status lookup and image transfer; client downloads are bounded to 45 seconds, abort when their result unmounts, reject non-image responses and preserve PNG/JPEG/WebP file extensions. The full-size link is also available, with honest save-from-browser wording.

Mock prediction state derives from the ID and elapsed time; it works across serverless instances without an in-memory job store. The default mock signing key is intentionally non-sensitive and cannot authorize live jobs. Live mode always requires a private signing key.

## Security boundary for sharing

This app is for a **restricted demo**. Platform protection is the selected authentication mechanism; no app-level password/login system is implemented.

- A private GitHub repository does not protect a running website. Verify access control for the page, APIs, static sample images and image optimization routes before sharing.
- The signed job cookie restricts status and downloads to issued jobs. It does **not** authorize a visitor to spend credits; platform protection must do that.
- The best-effort local submission guard limits five submissions per minute per browser session and overlapping requests in one process. It is bypassable by new sessions and is not distributed rate limiting or durable idempotency. It is deliberately not represented as a public spend-control mechanism.
- Configure hosting WAF/rate limits and provider budget limits for a protected pilot. An unrestricted public live endpoint requires durable authenticated quotas and ownership storage; that is outside this POC.
- No API keys, stack traces, raw upstream errors or image payloads are returned in errors. No private images are uploaded into CI artifacts.
- Cookie session access is temporary. There is no user history, durable ownership store or recovery after a secret rotation/session loss.

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
git diff --check
git check-ignore .env.local
```

Vitest uses the Node environment for API/security/provider tests and jsdom for UI/hook tests. FASHN calls are mocked, real credentials are cleared, and mock mode is the test default. Coverage includes all 16 routing combinations, asset validation/escape cases, schemas, provider errors and terminal states, safe output URLs, API ownership, download restrictions, filters, completion, duplicate-click prevention, timeout/recheck and polling cleanup.

Playwright runs the built production app at port **3100** in forced mock mode with no key. Build first. It tests desktop Chromium and a mobile iPhone-sized Chromium viewport, both workflows, filters, progress/disabled states, mock download, image loading, layout overflow and API guards. This is mobile-layout coverage, not a real-device Safari test. Reusing an arbitrary existing server is disabled to prevent testing a live-configured server accidentally. Screenshots/traces are disabled to keep future real sample faces out of automatic artifacts.

The latest full validation passed **138 Vitest tests across 10 files** and **8 Playwright tests**. These counts describe the current suite and should be updated if tests change. The [testing guide](testing-guide.md) includes the manual acceptance checklist, single-test commands and API examples.

CI runs frozen installation, lint, types, tests, build and Chromium smoke tests under Node 24 in mock mode. It has no FASHN secret. See [.github/workflows/ci.yml](../.github/workflows/ci.yml) and the [implementation report](implementation-status.md) for checks actually executed locally. The optional quality selector was intentionally omitted; all requests use the specified fixed budget settings.

## Live evaluation

The [quality log](quality-test-results.md) includes the complete T01–T16 matrix and human scoring rubric. All live rows are **Not run** until approved inputs, credentials and spending permission are supplied. Mock success demonstrates application behavior only, not provider quality or accurate fit.

Check [current FASHN API pricing](https://help.fashn.ai/plans-and-pricing/api-pricing) before buying credits. The specified fast/1K configuration is currently documented as 1 credit for full-body and 4 credits for portrait with face reference; actual dashboard billing is authoritative. Do not run quality comparisons or the full matrix without budget approval.

## Vercel deployment — manual, permission required

1. Review code/assets and authorize the push to the GitHub repository. No automatic deployment has been performed.
2. Import the repository into Vercel with Next.js, project root `.`, pnpm and Node 24.
3. Start with `TRYON_PROVIDER_MODE=mock`; configure **Deployment Protection before sharing**. Check unauthenticated requests to page, API and all static samples are denied. Verify the plan/entitlements actually protect the intended deployment.
4. Check health, image readiness, mobile layout and mock generation/download without credits.
5. Privately configure `FASHN_API_KEY` and a strong stable `DEMO_SESSION_SECRET`. After verifying platform protection, set `DEMO_DEPLOYMENT_PROTECTED=true`. Enable `TRYON_PROVIDER_MODE=live` only for that restricted deployment.
6. Configure platform rate/cost controls. Verify Node functions include the approved `public/demo` files; `next.config.ts` explicitly traces them. Do not use Edge runtime.
7. Obtain explicit spending approval and run T01, then T02, T03 and T04 as separately agreed. Record actual status, timings, billing and human quality findings.
8. Share only the protected preview link and verified reviewer access. Keep production/public live disabled until durable authorization and quotas are designed.

If platform protection is unavailable, remain in mock mode. A real server-side access gate covering API and assets or private authenticated storage would need to be implemented before sharing live; a client-only password is insufficient.

## Troubleshooting

| Issue | Action |
| --- | --- |
| Missing samples / `ASSET_MISSING` | Add consented images at the manifest paths and reload |
| `UNSUPPORTED_IMAGE` / `ASSET_TOO_LARGE` | Supply real JPEG/PNG/WebP bytes matching the extension, at most 10 MiB |
| `CONFIGURATION_ERROR` | Check mode, private API key, signing secret and production protection attestation |
| Provider authentication or credit error | Operator checks key/balance privately; never log credentials |
| Rate limited / transient service errors | Wait and recheck the existing prediction; do not automatically submit another |
| Status timeout | Use **Retry Checking Status**, preserving the original job and charge |
| No job ID after network failure | Check provider dashboard before attempting another paid request |
| Unauthorized status/download | Use the original submitting browser/session; check stable signing secret and platform access |
| Result expired | Save future outputs promptly; request a new generation only with spending approval |
| Distorted face, embroidery or dupatta | Log the limitation, improve approved source photography and evaluate quality before changing settings |
| Build worker blocked in a sandbox | Permit the build's local worker process; this is not a provider call |
| `pnpm: command not found` / wrong Node version | Activate Node 24, install pnpm 10.30.3, then retry from the repository root |
| Port 3000 / 3100 already in use | Stop the owning local process, or use another development port. E2E requires its own free port 3100 |
| `pnpm start` / E2E cannot find a build | Run `TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build` first; rebuild after application changes |
| Playwright browser missing / Linux shared libraries missing | Run `pnpm exec playwright install chromium`; on Linux use `pnpm exec playwright install --with-deps chromium` with the required system permissions |
| `MODE_CHANGED` | Reload the page after a provider-mode change; stale pages cannot silently submit to the other provider |
| Local samples changed but previews look stale | Reload the page; if the image optimizer still serves an old approved file, restart with a fresh build/cache as appropriate |

## Remaining owner requirements

Four sample inputs are included; review their [limitations and licenses](demo-image-sources.md) and supply better studio photographs for formal quality evaluation. Private credentials/credits and permission for the first real generation are still required. Live image quality, latency, billing, production protection and deployed behavior remain unverified until those steps are performed. Deployment and the optional 16-combination paid evaluation require separate authorization.
