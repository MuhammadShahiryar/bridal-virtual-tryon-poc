# Implementation and validation status

Date: 15 October 2026. This is a historical record of the initial build; see the [README](../README.md) for current status.

**Coding deliverable complete for phases 0–5. Four downloaded sample inputs are now included. Phase 6 requires credentials, spending approval, suitable evaluation inputs and human evaluation.** No paid AI calls, purchases, pushes or deployments were performed by the implementation agent.

The original specification remains at `BRIDAL_VIRTUAL_TRYON_CODEX_IMPLEMENTATION_PLAN.md` without changes. The repository was initially empty except for that staged plan. Work is on `main`; no commits were created and the original staged file was preserved.

## Milestones

| Phase | Delivered | Status |
| --- | --- | --- |
| 0 — Baseline | Single root Next.js project, Node 24, pnpm lockfile, dependencies, scripts, env protections and test infrastructure | Complete |
| 1 — Catalog/assets | Eight typed slots, Western/South Asian filters, full-body/portrait labels, illustrations, readiness checks, fixed-path and signature validation | Complete |
| 2 — AI/API | Official server-only SDK, separate full-body/portrait payloads, stateless mock workflow, submission and status endpoints, safe errors | Complete; live provider behavior unverified |
| 3 — UI | Responsive boutique layout, accessible selection, workflow disclosures, loading/error/completion states, bounded polling and deduplication | Complete |
| 4 — Comparison/save | Genuine full-body slider, distinct portrait comparison, session-bound download proxy, full-size links and expiration guidance | Complete; live imagery unverified |
| 5 — Validation/docs | Unit/API/component tests, desktop/mobile smoke tests, CI, setup/security/deployment documentation and quality log | Complete |
| 6 — Live evaluation | Approved photos, private API key/credits, T01–T04 paid tests and human scoring | Not run; owner actions required |

The optional advanced quality selector is omitted; fixed fast/1K/one-image defaults preserve the initial budget. No database, queue, image inference service or other out-of-scope infrastructure was added.

For first-time setup and all environment variables, use the [operations guide](operations.md). The [testing guide](testing-guide.md) contains command sequences, manual acceptance checks, focused/browser debugging commands and a non-billable mock API smoke test.

## Commands actually executed

| Command/check | Actual result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed; lockfile current |
| `pnpm lint` | Passed, no errors or warnings in final run |
| `pnpm typecheck` | Passed, including Next route type generation |
| `pnpm test` | Passed: 130 tests across 10 files after adding the sample images |
| Production build | Initial `pnpm build` passed during implementation. During the image follow-up, Turbopack's local CSS worker was blocked by an environment port permission even after requesting escalation; `TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build --webpack` passed with all 6 page/API routes built |
| `pnpm exec playwright install chromium` | Installed Chromium, headless shell and FFmpeg |
| `pnpm test:e2e` | Passed: 6 browser tests across desktop and mobile Chromium, including decoding all four included images through Next image optimization, fictional-adult labels and the public attribution file |
| Temporary visual QA | Passed: 2 extra browser captures; desktop/mobile illustration-only screenshots visually inspected; temporary test removed, screenshots outside the repository |
| Sample-image visual QA | Passed: desktop/mobile screenshots with the four downloaded inputs inspected; the lehenga's EXIF orientation displays upright. Temporary captures remained outside the repository; local inspection server stopped |
| `git diff --check` | Passed for review fixes; staged application files also pass. The supplied plan has four existing Markdown hard-break whitespace notices |
| New-file whitespace validation | Passed using `git diff --no-index --check` for new files |
| `git check-ignore .env.local` | Confirmed ignored |
| Client-bundle inspection | No `FASHN_API_KEY`, `DEMO_SESSION_SECRET` or `predictions.run` references found in `.next/static` |
| Server file tracing inspection | No environment files, Git metadata or test sources in traced server artifacts |
| Downloaded input validation | All four originals fully decoded using Next's installed Sharp dependency; formats, sizes and image dimensions checked; SHA-256 hashes recorded in the image source document |

Browser flows use the built production app in forced mock mode with an empty provider key and isolated local server. Both photo workflows, collection filters, disabled controls during work, completion, mock download, image loading, layout overflow, health and origin/session guards were exercised. Mobile coverage uses an iPhone-sized Chromium viewport, not actual iOS Safari hardware. No photo/face artifacts were uploaded.

Initial sandbox restrictions prevented package downloads, the build's CSS worker and the browser test server from running. These operations were rerun with the required tool permissions and passed. Initial SDK type mismatches were resolved and documented; they are not hidden integration successes.

## Material limitations and assumptions

- **Starter inputs included:** four downloaded samples cover one full-body adult, one portrait, one historical gown and one complete lehenga. The people are fictional AI-generated adults, with visible synthetic limitations; garments show mannequins. Four optional second-sample slots retain illustrations. Sources, licenses and benchmark limitations are in [demo-image-sources.md](demo-image-sources.md). Clean studio references, including a simple modern gown, are still needed for formal quality evaluation.
- **No real provider calls:** SDK integration is validated by types and mocked request assertions, not a genuine model output. `fashn@0.15.0` has stale types for Try-On Max `fast` and Product to Model face-reference fields; the narrow adapter follows verified current official endpoint docs. Review it before authorized live testing.
- **Authentication relies on platform protection:** production live mode requires a strong signing key and explicit protection attestation. The environment attestation does not configure or verify actual access control. Deployment protection must cover pages, APIs and static assets.
- **Local throttling is best effort:** the in-memory submission guard is neither distributed nor durable. A public live rollout requires authenticated durable quotas/idempotency and spend caps. This delivery is for a restricted POC.
- **No persistent storage/history:** job authorization uses a bounded set of at most six expiring signed cookies; mock status derives from the job ID/clock. Secret rotation/session loss ends access to old jobs through the app. Outputs remain on the provider's temporary CDN.
- **Download tradeoff:** upstream data is read as a bounded stream then buffered (20 MiB image maximum) to return actionable errors before attachment headers. Chunks and the final buffer can briefly coexist, using roughly twice the image size. Larger results can be saved through the full-size link.
- **Image validation is lightweight:** file size, signature, extension, allowlist and path containment are checked. A full decoder, dimension checks and EXIF correction were not added; upstream may reject corrupt or technically unsuitable images.
- **Quality and fit:** face resemblance, embroidery, dupatta placement, anatomy, latency and actual cost remain subject to human live evaluation. This app never promises accurate sizing or tailoring.
- **CI/deployment:** GitHub Actions configuration is present and equivalent local checks passed. Remote CI and Vercel behavior have not been exercised because nothing was pushed or deployed.

## Exact remaining owner steps

1. Review the four included inputs and their license/quality limitations. For formal evaluation, provide clean approved references, including a simple modern gown; optionally fill the four remaining second-sample slots at the README paths. Keep private images out of `public/` and Git.
2. Supply a private FASHN API key/credits and a random `DEMO_SESSION_SECRET` of at least 32 characters in ignored `.env.local`.
3. Explicitly authorize a scoped paid test, starting with T01 and then T02. Record actual outputs, timings, credit charges and subjective quality in `docs/quality-test-results.md`; proceed to portraits only as agreed.
4. Authorize any push/deployment separately. Before enabling live mode on Vercel, configure and verify platform protection, rate/spend controls and asset access, then set the production protection attestation.
5. Approve any higher-quality comparison or remaining T05–T16 calls separately. Record insufficient fidelity honestly before presenting the POC to a client.

## Follow-up review of staged files and working tree

Reviewed the entire staged application and current working tree, including UI events, hooks, server handlers, SDK serialization, assets, tests, build configuration and documentation. The staged snapshot was preserved during review, and corrections were left in the working tree at the end of that review. Later staging may change; inspect `git status`, `git diff` and `git diff --cached` for the current state. No commits were created during implementation or review.

Corrections from the review:

- Prevent stale mock pages from issuing paid generations after an operator switches the server to live mode. The page sends `X-TryOn-Mode`, and the backend rejects absent/mismatched values before contacting the provider.
- Check prediction identity at both the SDK status boundary and the browser boundary; reject mismatched job IDs/provider modes instead of displaying another result.
- Bound job cookies to six so repeated demonstrations do not eventually break every request through oversized Cookie headers.
- Inspect at most 12 signature bytes per image when checking catalog readiness. Full reads/base64 encoding occur only for live submission. Handle partial filesystem reads and changes during reading.
- Recover image fallbacks when selecting a new reference, handle missing comparison originals and mock-result images, and display the original person/outfit labels for each completed result even after changing selections.
- Bound client download time, prevent duplicate download events, abort on unmount, revoke object URLs and retain correct PNG/JPEG/WebP extensions. Reject HTML/login responses rather than saving them as images.
- Give status/download handlers explicit runtime budgets. Distinguish expired images from temporary CDN failures/rate limits, cancel failed upstream bodies, reject empty downloads and enforce the byte cap even without Content-Length.

Additional verification uses the installed official SDK with a mocked transport, proving that the documented compatibility fields reach the serialized request and that rejected submissions are not automatically retried. No real FASHN endpoint was contacted.

`pnpm audit --prod --json` reported zero known production dependency advisories. Browser regressions cover paused status rechecking, a recoverable expired-download response, and confirmation that those actions do not create another prediction. The provided plan's four trailing double spaces are Markdown hard breaks; its source has been preserved.
