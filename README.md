# Bridal Virtual Try-On

A proof of concept for a bridal store: pick a person, pick an outfit, and preview the look. Built with Next.js (App Router), React, TypeScript, Tailwind CSS, Zod and the FASHN AI SDK.

![Desktop view: catalog on the left, completed mock preview on the right](docs/images/desktop.png)

## Status

| Area | State |
| --- | --- |
| UI, API, job polling, download flow | Working, covered by unit and browser tests |
| Mock mode (default, free, no key needed) | Working; returns a labeled illustration, not an AI image |
| Live FASHN integration | Implemented and tested against a mocked transport; **not yet run against the paid API** |
| Camera capture, customer uploads, catalog admin | Not part of this proof of concept; people and outfits come from a fixed catalog |

## Run it

Requires Node 24 and pnpm 10.

```bash
pnpm install --frozen-lockfile
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev
```

Open <http://localhost:3000>, choose a person and an outfit, then select **Simulate Preview**.

## How it works

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as Next.js API
  participant P as Provider (mock or FASHN)
  B->>A: POST /api/try-on (personId, dressId)
  A->>A: Check origin, schema, mode and rate
  A->>P: Submit job
  A-->>B: 202, prediction ID and signed cookie
  loop Every 3s, with backoff
    B->>A: GET /api/try-on/{id}
    A->>P: Read status
    A-->>B: queued / processing / completed
  end
  B->>A: GET /api/try-on/{id}/download
```

- **Two workflows.** A full-body photo uses virtual try-on. A portrait uses a face reference to generate a new image, and the UI labels it that way.
- **Swappable provider.** Mock and live share one `TryOnProvider` interface, so the whole flow can be tested without spending credits.

## Engineering decisions worth a look

- **No accidental double charges:** submissions are never retried automatically, and a timed-out job is rechecked rather than resubmitted ([`useTryOn.ts`](src/components/tryon/useTryOn.ts)).
- **No surprise charges:** a page opened in mock mode cannot start a paid job if the server switches to live ([`route.ts`](src/app/api/try-on/route.ts)).
- **Job ownership without a database:** HMAC-signed, HttpOnly cookies restrict status and downloads to the browser that submitted the job ([`request-guard.ts`](src/lib/security/request-guard.ts)).
- **Untrusted output:** result URLs are limited to known HTTPS hosts, and downloads are capped by type, size and time ([`download/route.ts`](src/app/api/try-on/%5Bid%5D/download/route.ts)).

## Tests

```bash
pnpm lint && pnpm typecheck && pnpm test
TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

CI runs the same checks in mock mode.

## Known limits

The rate limiter is in-memory and per process, there are no user accounts, and results are not stored. A public live deployment would need authentication, durable quotas and spending caps. Previews are visual only and do not predict fit or size.

## More documentation

- [Operations guide](docs/operations.md): configuration, API contract, security and deployment
- [Beginner setup](docs/beginner-setup-guide.md) and [testing guide](docs/testing-guide.md)
- [AI provider comparison](docs/ai-provider-comparison.md)
- [Original implementation plan](BRIDAL_VIRTUAL_TRYON_CODEX_IMPLEMENTATION_PLAN.md)

## Image credits

People shown are fictional and AI-generated. The lehenga photo is by Iwaqarhashmi (CC BY-SA 4.0) and the gown is from The Metropolitan Museum of Art (CC0). See [sources and licenses](docs/demo-image-sources.md).
