# Bridal Virtual Try-On POC — Complete Implementation Plan for Codex

> **Status:** Implementation specification (not an implemented or tested application)  
> **Prepared:** 15 October 2026  
> **Canonical repository:** `bridal-virtual-tryon-poc`  
> **Purpose:** Give this file to Codex inside an empty/private GitHub repository; Codex must implement, test, and document the complete standalone demonstration in that repository.  
> **Product constraints confirmed by owner:** Manual sample images only; support South Asian and Western bridal outfits; support full-body and portrait/upper-body photos; no camera; standalone POC; prefer Node.js/React/Next.js.

---

## 0. Instructions to Codex — READ FIRST

You are the implementation agent for **this entire specification**. Treat it as the source of truth. Build a functional, attractive, secure-enough-for-a-controlled-demo Next.js application from the repository's current state.

**Operating rules:**

1. Inspect repository files, Git status, Node/pnpm availability, and the installed tooling before making changes. Never overwrite unrelated user work.
2. Implement all **MUST/P0** requirements, then **SHOULD/P1** requirements in this document. Keep architecture small and understandable; this is a POC, not a multi-service platform.
3. Follow the official FASHN TypeScript SDK and current documentation; verify names and signatures against the installed SDK's types. If an API signature differs from illustrative snippets here, adapt correctly and document the change. Do not fabricate successful integration tests.
4. Do not ask unnecessary product questions: the scope and decisions are specified here. Choose sound defaults when details are unspecified; put assumptions in `README.md`.
5. **Never initiate a billable FASHN generation without explicit approval from the repository owner.** CI, mock mode, unit tests, and default app startup must not spend credits. Live mode requires a real `FASHN_API_KEY` and explicit user action to trigger generation.
6. **Never commit API secrets or private-person photos.** Demo images in `public/` must be approved, consented, non-sensitive sample assets only.
7. Do not invent model outputs or label mock images as AI-generated. If credentials/assets are missing, build and test the application using a clearly labeled mock/preview mode and report what's blocked.
8. Complete a validation cycle (`lint`, `typecheck`, unit tests, production build, and browser/E2E smoke test if tooling available). Fix failures before claiming completion.
9. Keep the owner informed through concise milestone summaries. At the end list implemented features, actual validations executed, any limitations, and exact remaining manual steps (API key, approved photographs, Vercel setup).
10. Use small coherent commits only if appropriate/authorized in this repository; never push, deploy, purchase credits, install external agent skills, or modify paid-service settings without the owner's permission.

### Definition of success

The owner can run the demo locally, select a predefined person and bridal outfit, click a generation button, see a legitimate AI result **when configured and authorized**, and compare/download it. Full-body and portrait modes are clearly distinguished. The UI works gracefully before images or API credentials are added. The project builds cleanly and is deployable to Vercel.

---

## 1. Business objective and demo story

**Scenario:** The client owns a bridal-fashion website. A customer chooses her photograph and a dress and previews a bridal look without physically wearing the dress. We have no access to the client's original website or repository. We must validate the concept independently first.

**Demo flow:**

1. Open a beautiful, responsive landing page titled **Bridal Virtual Try-On**.
2. Choose one of the **predefined, manually supplied photographs**.
3. Choose a bridal outfit from **Western** or **South Asian** collections.
4. The app automatically chooses the appropriate AI workflow based on the person's photo type.
5. Click **Try On This Dress** for full-body input, or **Generate Bridal Look** for portrait input.
6. See progress/queue feedback, then a result image or actionable error.
7. Compare originals and result. For portrait mode, do **not** imply the output depicts actual body fit.
8. Open/save/download the resulting image, with awareness that the upstream URL will expire.
9. Repeat with a different selection to demonstrate real generation rather than a static marketing mockup.

### Explicit non-goals for this POC

No camera/webcam, no browser photo capture, no end-user upload flow, no sign-up/login system, no shopping cart/payment/checkout, no order management, no sizing/body measurements, no realistic fit or size guarantee, no garment recommendation engine, no training/fine-tuning, no Python inference server, no background job queue, no persistent database, no admin dashboard, no user history, no Twilio/email service, no integration into the client's site yet.

### Terminology and truthfulness

- **Virtual Try-On** = transfer an outfit onto an existing **full-body person photo** while attempting to retain identity, pose, and background.
- **AI Bridal Look Preview** = generate a **new fashion image** from a portrait face reference and outfit; original body geometry, pose, and background are *not* preserved and facial resemblance may vary.
- **Not a fitting tool:** This POC is visual exploration, not physically accurate tailoring, measurements, or fit prediction.

---

## 2. Fixed technical decisions

| Concern | Decision | Why |
| --- | --- | --- |
| Repo | `bridal-virtual-tryon-poc` | Descriptive and identifies POC scope |
| Monorepo/service choice | **One Next.js project**, not separate frontend/backend | Fastest integrated POC; minimal deployment |
| Frontend | React with **Next.js App Router** | Familiar stack, strong deployment story |
| Server/backend | Next.js Route Handlers on **Node.js runtime** | Secure provider API calls; REST contract for future integration |
| Language | TypeScript, strict where possible | Reliable API contracts |
| CSS | Tailwind CSS | Responsive, maintainable UI |
| UI icons | `lucide-react` | Consistent simple icons |
| Input validation | `zod` | Input contract at API boundary |
| AI SDK | Official `fashn` TypeScript SDK | Supported server-side model integration |
| Full-body AI | FASHN `tryon-max` | Preserves existing person photo and pose as best effort |
| Portrait AI | FASHN `product-to-model` + `face_reference` | Generates a new full-length styling preview |
| API lifecycle | SDK `predictions.run()` then `predictions.status()` | No long-running Vercel request; polling UX |
| Image sources | Manually provided files only | No camera or upload service |
| Temporary catalog | Typed TS arrays/objects | No database needed |
| Storage | `public/demo/` for **approved non-private** assets only | Zero external object-store dependency |
| Result storage | Default FASHN CDN URL, expiring | Avoid permanent storage for POC |
| Database | **None** | Avoid unused infrastructure |
| Auth for restricted demo | Platform-level deployment protection if available | Prevent unauthorized billable calls |
| Tests | Vitest + React Testing Library; Playwright smoke test | Deterministic non-billable tests |
| CI | GitHub Actions checks on PR/push | Catch lint/types/test/build regressions |
| Deployment | Vercel, Node.js server functions | Fits Next.js well |
| Package manager | pnpm | Lockfile, fast installs |
| OS | Linux/macOS/WSL shell | Commands below use bash |

**Do not add NestJS, Express, Fastify, PostgreSQL, MongoDB, Redis, Docker, Python, OpenCV, MediaPipe, segmentation/pose models, cloud storage, or background queues unless a tested requirement justifies them.** Future expansion is covered later.

### Tech versions

- Use current stable Next.js/React compatible with the scaffold at implementation time; commit exact resolved versions via `pnpm-lock.yaml` instead of blindly hard-coding potentially stale versions.
- Prefer **Node.js 22 or 24 LTS**, supported by the chosen Next.js version. The documented minimum for Next.js is Node.js 20.9, but current supported LTS is preferable.
- Pin/check Node version in `.nvmrc` (choose `22` or `24`) and use the same major version in CI.
- Avoid deprecated `next lint` command; with current Next.js use the scaffold's `pnpm lint` (`eslint`).

---

## 3. Repository creation and exact terminal bootstrap

### 3.1 Owner creates a private empty GitHub repository

GitHub repository settings:

- **Name:** `bridal-virtual-tryon-poc`
- **Visibility:** Private
- **Description:** `AI-powered bridal virtual try-on proof of concept using Next.js, TypeScript and FASHN AI.`
- **Initialize with README:** No
- **Initialize with `.gitignore`:** No
- **License:** None for now

Local commands (replace the GitHub owner placeholder):

```bash
# Prerequisite checks
node -v
npm -v
git --version

# Optional pnpm install if not already installed
npm install -g pnpm
pnpm -v

# Clone user's newly created empty repository
git clone https://github.com/YOUR_GITHUB_USERNAME/bridal-virtual-tryon-poc.git
cd bridal-virtual-tryon-poc
pwd
git status
```

GitHub will warn that the repository is empty; this is normal.

### 3.2 IMPORTANT: scaffold choice depends on whether this Markdown file is already in the repo

**Case A — Repo contains only `.git` (no plan/file yet):**

```bash
pnpm create next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias '@/*' \
  --use-pnpm \
  --disable-git \
  --yes
```

**Case B — Repo already contains `IMPLEMENTATION_PLAN.md` (most likely if running Codex):** `create-next-app` may reject a nonempty target directory. Scaffold safely in a **temporary sibling** and copy its generated files into this Git repository without replacing the plan:

```bash
# Run FROM inside bridal-virtual-tryon-poc
cd ..
pnpm create next-app@latest bridal-tryon-scaffold \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias '@/*' \
  --use-pnpm \
  --disable-git \
  --yes

# Move generated files into the existing Git repo, preserving its .git and plan.
# Verify the destination is still just the intended empty repo + plan first.
cp -R bridal-tryon-scaffold/. bridal-virtual-tryon-poc/
cd bridal-virtual-tryon-poc

# Confirm expected files exist before removing the temporary scaffold
ls -la
# Once verified:
cd ..
rm -rf bridal-tryon-scaffold
cd bridal-virtual-tryon-poc
```

Codex should adapt to the actual repo instead of rerunning scaffolding on an already initialized project. A single Next.js app root is required, **not** `frontend/` + `backend/` nested apps.

### 3.3 Install dependencies

```bash
pnpm add fashn zod lucide-react server-only

pnpm add -D \
  vitest \
  jsdom \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  @playwright/test

# Install browser for Playwright (if local/CI environment supports it)
pnpm exec playwright install chromium
```

Next.js/React/TypeScript/Tailwind/ESLint should be supplied by the scaffold; do not redundantly install extra frontend frameworks.

Optionally install official FASHN agent skill for Codex **only with owner approval**:

```bash
npx skills add fashn-ai/fashn-skill
```

Official skill docs: https://docs.fashn.ai/getting-started/agent-skill . This is optional; the SDK and docs are sufficient.

### 3.4 Package scripts

Ensure `package.json` includes at least the following scripts, preserving scaffold-provided valid scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  }
}
```

Use `pnpm install` after adjusting scripts/configs. A `vitest.config.ts`, `src/test/setup.ts`, and `playwright.config.ts` must be created to support these scripts.

### 3.5 Environment configuration

Create `.env.example` (**safe to commit**):

```dotenv
# REQUIRED for live AI generation; never prefix NEXT_PUBLIC_
FASHN_API_KEY=

# Defaults to mock when unset; valid values: mock | live
TRYON_PROVIDER_MODE=mock

# Used only if implementing an app-level passcode gate instead of platform protection
# DEMO_ACCESS_PASSWORD=
# DEMO_SESSION_SECRET=
```

Create `.env.local` (**NEVER commit**):

```bash
cp .env.example .env.local
```

In `.env.local` the owner eventually supplies the real key and chooses live mode:

```dotenv
FASHN_API_KEY=YOUR_REAL_SECRET_KEY
TRYON_PROVIDER_MODE=live
```

Codex must confirm `.env.local` is ignored:

```bash
git check-ignore .env.local
```

If the key is absent, mock mode and build/tests must still work. If `TRYON_PROVIDER_MODE=live` but the key is missing, show a clear server-side config error; **never** silently return a fabricated real-looking result.

Obtaining a key: https://docs.fashn.ai/getting-started/api-setup . FASHN requires API credits before key creation; account/payment is an owner step.

### 3.6 Folder creation

```bash
mkdir -p public/demo/people public/demo/dresses
mkdir -p src/components/catalog src/components/tryon src/components/ui
mkdir -p src/lib/ai src/lib/assets src/lib/security
mkdir -p src/types src/test
mkdir -p 'src/app/api/try-on/[id]/download'
mkdir -p 'src/app/api/try-on/[id]'
mkdir -p .github/workflows

touch public/demo/people/.gitkeep public/demo/dresses/.gitkeep
```

**Asset naming contract** (the owner replaces/places real consented image files later):

```text
public/demo/people/fullbody-01.jpg
public/demo/people/fullbody-02.jpg
public/demo/people/portrait-01.jpg
public/demo/people/portrait-02.jpg

public/demo/dresses/western-gown-01.jpg
public/demo/dresses/western-gown-02.jpg
public/demo/dresses/south-asian-lehenga-01.jpg
public/demo/dresses/south-asian-lehenga-02.jpg
```

If files are missing, **do not** create fake photos of real people or pretend AI results exist. Provide unobtrusive placeholder SVGs/CSS and clear missing-asset messages. Live generation for a missing pair must be disabled or return a controlled `ASSET_MISSING` error without contacting FASHN.

### 3.7 Run initial local app

```bash
pnpm dev
# Browse http://localhost:3000
```

---

## 4. Canonical file/folder architecture

Exact file names may be minimally adjusted to fit framework conventions; preserve these boundaries.

```text
bridal-virtual-tryon-poc/
├── IMPLEMENTATION_PLAN.md              # This specification
├── README.md                           # Project setup, use, privacy, limitations
├── .env.example
├── .env.local                         # gitignored
├── .nvmrc
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
├── eslint.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── .github/
│   └── workflows/
│       └── ci.yml
├── public/
│   └── demo/
│       ├── people/                     # Approved person photos (manual)
│       ├── dresses/                    # Approved garment photos (manual)
│       └── placeholders/               # Non-photographic illustrative placeholders
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── health/route.ts
    │   │   └── try-on/
    │   │       ├── route.ts            # POST submit
    │   │       └── [id]/
    │   │           ├── route.ts        # GET prediction state
    │   │           └── download/
    │   │               └── route.ts   # GET attachment stream, safe URL only
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── loading.tsx                  # optional
    │   └── not-found.tsx               # optional
    ├── components/
    │   ├── catalog/
    │   │   ├── PersonGallery.tsx
    │   │   ├── DressGallery.tsx
    │   │   └── SelectionSummary.tsx
    │   ├── tryon/
    │   │   ├── TryOnWorkspace.tsx
    │   │   ├── TryOnResult.tsx
    │   │   ├── TryOnProgress.tsx
    │   │   └── BeforeAfterComparison.tsx
    │   └── ui/                          # Minimal accessible shared primitives
    ├── lib/
    │   ├── catalog.ts                   # Typed, static catalog
    │   ├── ai/
    │   │   ├── fashn-client.ts          # SDK creation, server-only
    │   │   ├── service.ts               # Provider interface + AI routing
    │   │   ├── fashn-provider.ts        # FASHN implementation
    │   │   ├── mock-provider.ts         # Deterministic tests/demo UI, labeled MOCK
    │   │   └── prompts.ts               # Portrait prompt variants
    │   ├── assets/
    │   │   └── load-demo-image.ts       # Allowlisted file->data URI helper
    │   └── security/
    │       ├── provider-url.ts          # CDN allowlist
    │       └── request-guard.ts         # Auth/origin/rate-limit integration
    ├── types/
    │   └── tryon.ts                     # Contracts + discriminated unions
    └── test/
        ├── setup.ts
        ├── catalog.test.ts
        ├── ai-routing.test.ts
        ├── api-submit.test.ts
        ├── api-status.test.ts
        └── ui.test.tsx
```

**Architecture principle:** UI knows nothing about API secrets or FASHN SDK. It communicates with the app's typed REST handlers. Server resolves catalog IDs to fixed paths, loads files, and calls the provider behind an interface. No general-purpose file-system path or URL is accepted from the browser.

---

## 5. Static catalog and domain types

Create a typed, validated catalog. Use IDs, not filenames or URLs, in requests.

```ts
export type PhotoType = 'full-body' | 'portrait';
export type DressCategory = 'western' | 'south-asian';
export type OutfitStructure = 'one-piece' | 'multi-piece';
export type PreviewMode = 'virtual-try-on' | 'bridal-look-preview';

export type PersonItem = {
  id: string;
  displayName: string;
  photoType: PhotoType;
  imagePath: string; // hardcoded local public path only
  alt: string;
};

export type DressItem = {
  id: string;
  displayName: string;
  category: DressCategory;
  structure: OutfitStructure;
  imagePath: string;
  alt: string;
  notes?: string;
};
```

### Catalog people

| ID | Path | `photoType` |
| --- | --- | --- |
| `person-full-01` | `/demo/people/fullbody-01.jpg` | `full-body` |
| `person-full-02` | `/demo/people/fullbody-02.jpg` | `full-body` |
| `person-portrait-01` | `/demo/people/portrait-01.jpg` | `portrait` |
| `person-portrait-02` | `/demo/people/portrait-02.jpg` | `portrait` |

### Catalog outfits

| ID | Path | `category` | `structure` |
| --- | --- | --- | --- |
| `dress-western-01` | `/demo/dresses/western-gown-01.jpg` | `western` | `one-piece` |
| `dress-western-02` | `/demo/dresses/western-gown-02.jpg` | `western` | `one-piece` |
| `dress-south-asian-01` | `/demo/dresses/south-asian-lehenga-01.jpg` | `south-asian` | `multi-piece` |
| `dress-south-asian-02` | `/demo/dresses/south-asian-lehenga-02.jpg` | `south-asian` | `multi-piece` |

**Behavior:** category controls grouping and test prompts; **person photo type controls AI model**. For a multi-piece outfit use a single photograph showing the entire coordinated set on the first pass. Never automatically change portrait to full-body classification using weak inference. Users can see the category/label in the selection UI.

**Missing images:** Either show a designated placeholder and disable that specific choice, or show a helpful configuration banner. No broken `<img>` icons. Include an asset requirements section in the README.

---

## 6. Model choice, params, and request routing

### 6.1 Workflow A — Full-body person + any outfit

Provider: FASHN **Try-On Max** / model name `tryon-max`.

```json
{
  "model_name": "tryon-max",
  "inputs": {
    "model_image": "data:image/jpeg;base64,...",
    "product_image": "data:image/jpeg;base64,...",
    "generation_mode": "fast",
    "resolution": "1k",
    "num_images": 1,
    "output_format": "png"
  }
}
```

Defaults: `fast` + `1k` + 1 output. Expose generation quality only in a protected advanced/developer control if really necessary; keep the initial experience simple and inexpensive. More detailed client-facing output may use `balanced` + `2k` after actual comparison and owner approval.

- Input: full-body photograph -> `model_image`.
- Outfit: complete gown/lehenga reference -> `product_image`.
- Objective: best-effort preservation of face, person pose, lighting, background, and outfit appearance.
- Optional prompt: keep conservative. Do **not** use overly aggressive prompts that override garment identity.
- Known risk: heavy embroidery, dupatta placement, multi-piece layers, hands/hair overlap, and garment silhouette may change.

### 6.2 Workflow B — Portrait/upper-body person + any outfit

Provider: FASHN **Product to Model** / model name `product-to-model`.

```json
{
  "model_name": "product-to-model",
  "inputs": {
    "product_image": "data:image/jpeg;base64,...",
    "face_reference": "data:image/jpeg;base64,...",
    "face_reference_mode": "match_reference",
    "prompt": "A tasteful, photorealistic full-length adult bridal fashion photograph; head-to-toe composition; complete bridal outfit visible; natural proportions; neutral elegant studio background; preserve the outfit colors and details as faithfully as possible.",
    "aspect_ratio": "3:4",
    "generation_mode": "fast",
    "resolution": "1k",
    "num_images": 1,
    "output_format": "png"
  }
}
```

Use `face_reference` for the person's portrait, **not** `model_image`. Prefer `match_reference` for facial resemblance; it is documented to favor the reference face's pose/expression. The provider produces a new model image, **not** the exact original body. A portrait can only guide appearance, not reconstruct accurate body measurements.

**Prompt customization:**

- Western: `Full-length elegant Western wedding gown, complete gown in frame, head-to-toe, softly lit studio, simple refined background, natural hands and feet.`
- South Asian: `Full-length South Asian bridal fashion editorial, blouse and skirt/lehenga with coordinated dupatta visible, intricate embroidery preserved where possible, head-to-toe, elegant neutral studio, natural hands and feet.`
- Keep prompts short; product image is still the main garment specification.
- **Never promise** 100% identity, exact embroidery reproduction, or fit accuracy.

### 6.3 Routing table

| Person | Garment | Mode | Provider |
| --- | --- | --- | --- |
| Full-body | Western gown | `virtual-try-on` | `tryon-max` |
| Full-body | South Asian outfit | `virtual-try-on` | `tryon-max` |
| Portrait | Western gown | `bridal-look-preview` | `product-to-model` + face reference |
| Portrait | South Asian outfit | `bridal-look-preview` | `product-to-model` + face reference |

**Do not introduce** a preprocessing ML service (MediaPipe/segmentation etc.) in the initial architecture. Only add if systematic testing shows it is necessary; document extra cost/latency and get approval first.

### 6.4 Why two workflows are necessary

Try-On Max takes an existing `model_image` and attempts to preserve its composition. A portrait does not show the person's full body. Product to Model instead creates a new full-length look guided by the face reference. These workflows are different and **must** be labeled accurately in the UI.

### 6.5 Technical provider constraints (verify current docs before shipping)

- Input image technical limit (both endpoints): **30 MiB/image**, minimum **15×15 px**, input aspect ratio **1:16 to 16:1** (API limits; we set stricter quality constraints).
- Local app policy: recommend <= **10 MB per file**, JPEG/PNG/WebP only if SDK/provider accepts encoded MIME (validate format on server).
- Portrait face reference adds about **20 seconds** vs equivalent non-reference generation, per provider estimates; actual timing varies.
- Default generated CDN URLs **expire around 3 days**; download or persist approved outputs before expiry.
- Completed status returns `output: ["https://cdn.fashn.ai/.../output_0.png"]`; provider may also use `media.fashn.ai`.

---

## 7. Server-side AI SDK integration

Use official package `fashn` **only on the server** and a factory that fails clearly when live credentials are missing.

```ts
// Example design, not a substitute for compiling against installed SDK
import 'server-only';
import Fashn from 'fashn';

export function getFashnClient() {
  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) throw new Error('FASHN_API_KEY is not configured');
  return new Fashn({ apiKey });
}
```

The TypeScript SDK documents:

```ts
const job = await client.predictions.run({
  model_name: 'tryon-max',
  inputs: { model_image: personDataUri, product_image: dressDataUri },
});
// job.id

const status = await client.predictions.status(job.id);
// status.status; status.output; status.error
```

For `product-to-model` change the model name and inputs per §6.2. **Do not use** `predictions.subscribe()` for browser-facing serverless request handling; it keeps the request open while auto-polling. `run` + separately polled `status` is our deliberate architecture.

Implement `TryOnProvider` interface for both live and deterministic mock providers:

```ts
type GenerateInput = {
  person: PersonItem;
  dress: DressItem;
  mode: PreviewMode;
};

type SubmitResult = { predictionId: string; mode: PreviewMode };

type JobState =
  | { status: 'starting' | 'in_queue' | 'processing'; imageUrl: null }
  | { status: 'completed'; imageUrl: string }
  | { status: 'failed' | 'canceled' | 'time_out'; imageUrl: null; error: string };

interface TryOnProvider {
  submit(input: GenerateInput): Promise<SubmitResult>;
  status(predictionId: string): Promise<JobState>;
}
```

Codex may add narrower fields in order to pass paths/data URIs to the provider without mixing UI types. Status variants `canceled` / `time_out` appear in SDK error guidance even though the basic REST status reference emphasizes five common states; treat *any unknown terminal/error response* defensively rather than polling forever.

### Mock mode

- Environment `TRYON_PROVIDER_MODE=mock` enables **zero paid requests**.
- Return fixed, deterministic fake prediction IDs and statuses from a mock provider for UI/tests. For a serverless deployment, in-memory state isn't reliable across requests; use deterministic ID-to-state behavior independent of process memory, or a signed mock token.
- Any simulated result must be clearly labeled **"Mock preview — not generated by AI"** and visually distinct from real provider output.
- Never use a random public bridal model image as proof of a try-on result.
- A local-first implementation can show a placeholder mock result (not a generated face) and still fully exercise UI state transitions.
- No attempts to infer input identity from mock assets.

---

## 8. Safe image loading and optional preprocessing

### Input resolution from IDs

API receives **catalog IDs** only. Server looks up `personId`/`dressId` in immutable server catalog; rejects unknown IDs. An attacker must **not** be able to submit file paths, arbitrary `http://` URLs, local server paths, base64 files, or direct image content in the initial POC.

### Server-side loader contract

Implement a helper that:

1. Accepts a **known catalog record**, never raw path from JSON.
2. Checks prefix `/demo/people/` or `/demo/dresses/` and ensures resolved filesystem path stays within the approved `public/demo` directory.
3. Checks file existence, file size <=10 MB, MIME extension and preferably detected file signature to avoid mislabeled files.
4. Uses `node:fs/promises` `readFile` and emits a correct `data:image/<format>;base64,...` string.
5. Does not log image contents or API keys.
6. Returns typed `ASSET_MISSING`, `ASSET_TOO_LARGE`, `UNSUPPORTED_IMAGE`, or `INVALID_ASSET` errors.

**Example intent (adapt with real path checks):**

```ts
const bytes = await readFile(absoluteCatalogAssetPath);
const dataUri = `data:image/jpeg;base64,${bytes.toString('base64')}`;
```

This approach avoids setting up S3/Blob for the POC and works on Vercel when photos are checked into deployment **and approved for that use**. For real private-user photos, do not place them in `public/`; replace this design with private authenticated storage later.

### Image preparation checklist

- Use **adult subjects** and obtain consent from all identifiable people.
- Full-body: clear standing pose; whole outfit area visible; face not hidden; arms not obscuring major garment areas; feet preferably visible.
- Portrait: frontal/near-frontal face, good lighting, minimal obstructions; face reference is for resemblance only.
- Western gown: entire front of gown visible; clean product photography; avoid large watermarks.
- South Asian outfits: supply a photo showing complete coordinated outfit including blouse/shirt, skirt/gharara, and dupatta; minimize occlusion and distracting accessories.
- Avoid extreme crops, mirror selfies with phones blocking faces, heavy filters, tiny/blurred images, out-of-frame garments.
- Keep original image aspect ratio; **do not stretch** to fit preview. Use `object-contain` in selection/preview where full visibility is important.
- No automatic background removal/cropping pipeline in MVP. Add only if controlled comparison shows quality gains.
- Optional later: verify dimensions and correct EXIF orientation with `sharp` (only add dependency when necessary); preserve originals.

---

## 9. App API design and exact contracts

The browser communicates only with same-origin Next.js endpoints. No browser-side FASHN requests. Responses must be typed and validated.

### `GET /api/health` (P1)

Response 200:

```json
{ "ok": true, "service": "bridal-virtual-tryon-poc" }
```

Never disclose presence/value of API key or internal provider account information.

### `POST /api/try-on` (P0)

Request:

```json
{
  "personId": "person-full-01",
  "dressId": "dress-south-asian-01"
}
```

Success (202 Accepted):

```json
{
  "predictionId": "provider-or-safe-job-id",
  "mode": "virtual-try-on",
  "status": "starting",
  "isMock": false
}
```

**Server algorithm:**

1. Apply deployment protection / auth guard where relevant; enforce same-origin policy for state-changing requests.
2. Enforce bounded `Content-Type: application/json` and request body size.
3. Validate `personId` + `dressId` as required strings with Zod; reject extra unexpected fields (`.strict()` or equivalent).
4. Look up IDs; reject unknown/disabled assets (`400`/`404`).
5. Determine `mode` from `person.photoType`. Do **not** let arbitrary frontend input force a provider model.
6. Check assets exist and pass validation **before** any paid request.
7. Apply generation limits/guards, show explicit downstream errors.
8. In mock mode, return an appropriate mock prediction.
9. In live mode, convert approved images to data URIs and call `fashn.predictions.run` with correct model inputs.
10. Return prediction/job ID immediately. **Do not** wait for generation in this handler.

Expected errors (standard shape):

```json
{
  "error": {
    "code": "ASSET_MISSING",
    "message": "The selected demo photograph has not been added yet."
  }
}
```

Suggested HTTP cases: `400 INVALID_REQUEST`, `404 NOT_FOUND`, `409 ALREADY_RUNNING` (if idempotency implemented), `413 ASSET_TOO_LARGE`, `429 RATE_LIMITED`, `500 CONFIGURATION_ERROR`, `502 UPSTREAM_ERROR`, `503 PROVIDER_UNAVAILABLE`.

Avoid leaking `FASHN_API_KEY`, raw stack traces, image base64 data, or full upstream payloads in client-visible errors/logs.

### `GET /api/try-on/{predictionId}` (P0)

- Validate prediction ID length/characters (provider IDs can contain hyphens/suffixes; use an appropriate conservative whitelist).
- Use `predictions.status(id)` in live mode, deterministic status in mock mode.
- Map to app-level state, return only minimal safe fields:

In progress:

```json
{
  "predictionId": "some-id",
  "status": "processing",
  "imageUrl": null,
  "error": null,
  "isMock": false
}
```

Completed:

```json
{
  "predictionId": "some-id",
  "status": "completed",
  "imageUrl": "https://cdn.fashn.ai/safe-output.png",
  "error": null,
  "isMock": false
}
```

Failed:

```json
{
  "predictionId": "some-id",
  "status": "failed",
  "imageUrl": null,
  "error": "Unable to produce a result with the selected photographs.",
  "isMock": false
}
```

Add `Cache-Control: no-store` for status responses. Never expose generic status lookups to untrusted unauthenticated users on a publicly accessible deployment. Only accept a returned image URL from the known FASHN output domains, over HTTPS.

### `GET /api/try-on/{predictionId}/download` (P1)

Provide a dependable download that:

- authenticates the request in a deployed demo;
- retrieves the status from the provider (or only works for a safe mapped authorized result);
- confirms `completed` and trusted `https://cdn.fashn.ai` or `https://media.fashn.ai` URL;
- **does not accept arbitrary external URL parameters** (SSRF protection);
- fetches and streams the output with limits/timeouts and `Content-Disposition: attachment; filename="bridal-tryon-<safe-id>.png"`;
- handles expired result URLs clearly;
- does not silently store original photos on the server.

If stream proxy would introduce complexity or deployment issues, as an initial temporary alternative show an **Open Full-size Image** link with honest wording that the user may save it from there. Do not call a simple cross-origin anchor a guaranteed download.

### REST contract stability

Future NestJS/Express integration should require replacing backend route implementation, not rewriting the UI. Avoid using Server Actions as the only interface.

---

## 10. Frontend UI/UX specification

### Theme / visual direction

Premium bridal boutique, not generic developer dashboard:

- Main background: ivory/soft warm white (e.g. `#FFFAF7`).
- Primary: muted burgundy/wine (e.g. `#8B2342`).
- Accent: restrained antique gold (e.g. `#C7A46A`).
- Text: charcoal (`#262326`); subtle neutral borders.
- Spacious typography, elegantly sized headings, minimal ornamentation.
- Responsive desktop 2-column selection/result layout; mobile stacks in a logical order.
- Accessible visible focus, buttons, labels, alt text, status announcements.

Do not mimic client branding; the client has not supplied access or brand assets.

### Primary page layout (P0)

1. **Header:** “Bridal Virtual Try-On” + one-line concept explainer + visible “Prototype” indicator.
2. **Person selection section:** 4 cards (2 full-body, 2 portrait), selected state, clear image type label. Missing assets clearly flagged.
3. **Outfit section:** Western / South Asian filter tabs (All/Western/South Asian optional), outfit cards show images and human-readable titles.
4. **Selection summary:** person thumbnail, dress thumbnail, mode label, small privacy/accuracy note.
5. **Generate CTA:** enabled only when a complete valid pair and valid configuration exist; loading prevents duplicate clicks.
6. **Result panel:** initial empty state, queued/loading/progress status, final image, error state with safe retry, open/download.
7. **Comparison:** full-body result uses an actual before/after comparison; portrait result uses **Face reference / AI-generated bridal look** side-by-side with truthful labels (not a body-fit before/after).
8. **Footnote:** AI preview may alter details; not a sizing/fit tool; prototype demonstration.

### UI button labels / hints

| Condition | Button | Supporting text |
| --- | --- | --- |
| Full-body selected | `Try On This Dress` | `Preview this outfit on the selected full-body photograph.` |
| Portrait selected | `Generate Bridal Look` | `Creates a new full-length look from your face reference; pose/body shape won't be preserved.` |
| Missing photo/dress | Disabled + reason | `Add the selected sample files to continue.` |
| Running | `Generating...` | `Preparing images`, `In queue`, `Creating bridal look` based on status |
| Completed | `Generate Another Look` | Result shown with truthful AI mode label |
| Mock | `Simulate Preview` | Persistent `Mock preview — not AI-generated` label |

### State model (P0)

```text
idle -> validating -> submitting -> starting/in_queue/processing
     -> completed -> optional new selection
     -> failed (retry)
     -> timed_out_client (allow user to re-check existing job; don't submit another automatically)
```

- Cancel in-flight **polling** on component unmount or when starting a new job; stopping polling does not cancel or refund an upstream generation.
- After receiving a prediction ID, poll `GET /api/try-on/{id}` every ~3 seconds, up to a bounded **~3-4 minutes**. Show a timeout message and **Retry Checking Status** action using the same prediction ID rather than automatically starting another paid job.
- Clean up polling via AbortController where feasible.
- Handle non-JSON, unauthorized, 429, and 5xx errors gracefully.
- Maintain current selection and generated result state without race conditions if user changes selection while job runs: simplest POC approach is to lock selectors until the job completes or stops, or snapshot IDs per job.
- Always announce status with `aria-live="polite"` and error with `role="alert"`.
- Use `next/image` for local assets; for changing provider output domains either configure `remotePatterns` **exactly for allowed FASHN domains** or use a plain `<img>`/unoptimized Next Image with explicit domain checks. Never whitelist `*` for arbitrary remote images.
- Display full garment with `object-contain`; don't crop bridal skirt/hemline in previews.

### P1 polish

- Keyboard-accessible before/after slider for genuine full-body Try-On Max output.
- Keyboard-friendly lightbox, download route, result-view magnification.
- Delicate loading skeleton/animation without pretending progress percentages reflect actual AI inference.
- Dedicated mobile layout and well-designed empty states.
- Optional small, protected quality selector (`fast/1k` vs `balanced/2k`) visible only to development/demo operator and never controlled by arbitrary public request parameters.

---

## 11. Test fixtures, matrix, and quality evaluation

### 11.1 Fixture requirements

Owner will eventually provide exactly/at least:

- 2 consented adult **full-body** images.
- 2 consented adult **portrait/upper-body** images.
- 2 **Western gown** product images (one simple, one detailed).
- 2 **South Asian bridal** complete outfit photos (one lehenga, one multi-piece set with dupatta).

Until then, UI and automated tests use **clearly labeled non-photographic placeholders** and a no-charge mock provider. Do not start any real provider test if a selected asset is missing.

### 11.2 Priority live tests — owner authorizes API charges

| Test | Input | Outfit | Required observations |
| --- | --- | --- | --- |
| T01 | Full-body | Western simple gown | Pose, face, hemline, arms, garment outline |
| T02 | Full-body | South Asian lehenga | Blouse, embroidery, dupatta, skirt layering |
| T03 | Portrait | Western gown | Face resemblance, full-length composition, gown fidelity |
| T04 | Portrait | South Asian outfit | Face resemblance, full outfit, dupatta, embroidery |

Run **T01 first**, then **T02**, then portraits. Compare one successful `fast/1k` output with `balanced/2k` only if quality needs improvement and budget allows.

### 11.3 Full 4 × 4 test matrix

Each of 4 people × 4 outfits = **16 combinations**:

| Person | Western 01 | Western 02 | South Asian 01 | South Asian 02 |
| --- | --- | --- | --- | --- |
| Full-body 01 | T01 | T05 | T02 | T06 |
| Full-body 02 | T07 | T08 | T09 | T10 |
| Portrait 01 | T03 | T11 | T04 | T12 |
| Portrait 02 | T13 | T14 | T15 | T16 |

Record every output in a human-maintained test log (e.g. `docs/quality-test-results.md`), noting model, input IDs, status, provider generation mode, credits, subjective quality scores, and failures. Do not publish face images in CI artifacts.

### 11.4 Quality rubric

Grade each as **Pass / Needs improvement / Fail**, with comments:

- Adult person's identity/face reasonably recognizable (relative to mode).
- Main garment color and silhouette recognizable.
- Embroidery/details acceptably close (no exact-fidelity promise).
- South Asian blouse/skirt/dupatta composition visually coherent.
- Western gown neckline/hemline coherent.
- Hands/arms and anatomy plausible.
- No severe distortions, cloning, missing limbs, background artifacts.
- Output fits requested frame and head-to-toe composition (portrait mode).
- Image attractive enough for demo at normal viewing size.
- Generation time and cost acceptable.

**Crucial:** Strong-looking output does not establish realistic garment dimensions. Clearly label limitations.

### 11.5 Unit tests (MUST)

With Vitest + Testing Library, test:

1. Full-body routes to `tryon-max`, all outfit types.
2. Portrait routes to `product-to-model` with `face_reference`, all outfit types.
3. Catalog IDs only; unknown IDs produce controlled errors.
4. Input schema rejects missing, malformed, or extra fields.
5. Asset loading refuses traversal/unsupported format/oversized/missing file.
6. Missing API key in **live** mode returns safe configuration error with no billable request.
7. Mock provider emits deterministic status flow and no FASHN API calls.
8. API route handles `starting`, `in_queue`, `processing`, `completed`, `failed`, canceled/timeout variants.
9. Completed result uses valid output domain, refuses arbitrary URL.
10. UI selected cards, filter, mode distinction, disabled invalid selections, loading, error, completion.
11. Portrait results use correct labels and don't imply true fit.
12. Polling stops/cleans up, timeout preserves prediction ID, and repeated submission is prevented while busy.
13. Download handler rejects SSRF/arbitrary host and invalid IDs if implemented.

Use mocked `fashn` SDK responses in tests. Tests **must not** read live API keys or generate paid images. Do not assert fake realism/image quality programmatically from mock output.

### 11.6 E2E tests (SHOULD)

Playwright against local app in mock mode:

- Home loads with title and selectors.
- Western/South Asian filter works.
- Full-body selection shows Try-On button and virtual-try-on description.
- Portrait selection shows Generated Look button and accurate disclaimer.
- Generate in mock mode transitions through appropriate statuses and shows *MOCK* badge.
- Result preview and responsive/mobile layout work.
- No broken asset placeholders.

Use Playwright `webServer` config that starts `pnpm dev` (or dedicated test mode), with `TRYON_PROVIDER_MODE=mock`. CI can run Chromium headless if runner supports it; otherwise document limitation and still execute unit/build checks.

---

## 12. Cost and performance budget (verified 15 Oct 2026)

Provider publicly lists on-demand API **$0.075/credit**, minimum **100 credits = $7.50**. Credits are purchased separately from the consumer FASHN app. Pricing may change; check before spending: https://help.fashn.ai/plans-and-pricing/api-pricing .

FASHN Try-On Max credit table (also Product to Model base cost):

| Mode | 1K | 2K | 4K |
| --- | ---: | ---: | ---: |
| `fast` | 1 | 2 | 3 |
| `balanced` | 2 | 3 | 4 |
| `quality` | 3 | 4 | 5 |

**Product-to-Model with `face_reference` adds 3 credits per output image.** Multiply per-output charge by `num_images` if >1 (we set 1).

| Test case | Credits at fast/1k | Estimated on-demand price |
| --- | ---: | ---: |
| Full-body Try-On Max (no face reference) | 1 | $0.075 |
| Portrait Product to Model + face reference | 4 | $0.300 |
| 8 full-body test combinations | 8 | $0.600 |
| 8 portrait test combinations | 32 | $2.400 |
| **Entire 4×4 matrix** | **40** | **$3.000** |

Cost excludes repeats, failed attempts with any special billing exceptions, additional results, and higher modes. Failed predictions are generally not charged per provider docs. Actual billing is authoritative in the provider dashboard.

**Timing:** FASHN reports around 10 sec for `fast/1k` and 25 sec for `balanced/2k`, with portrait face reference typically adding ~20 sec. **These are service estimates, not SLAs.** Display useful indefinite/progress state without a fake percent counter.

**Cost safety controls:**

- default `TRYON_PROVIDER_MODE=mock`;
- no automatic provider calls on app startup/tests/CI;
- submit only after explicit user click;
- disable button during submission;
- strict server-side access on any deployed endpoint;
- throttle generation to a low user/IP rate if publicly exposed (platform-level protection is preferred);
- do not implement automatic rerun on status timeout;
- keep `num_images: 1`;
- no model-parameter overrides from untrusted public clients.

---

## 13. Security, privacy, and operational hardening

### MUST before sharing deployed demo

1. **API keys server-side only**; never `NEXT_PUBLIC_FASHN_API_KEY` and never log token content.
2. Never check `.env.local` into Git. Include `.env.example` as placeholders only.
3. **Private GitHub repository does NOT make the deployed site private.** Enable **Vercel Deployment Protection** if available for the target preview, including the API routes and static assets. Check exact behavior/entitlements in Vercel at deployment time.
4. If platform protection cannot secure the preview, implement a real server-side access gate (secure HttpOnly signed cookie with expiration, HTTPS, SameSite, suitable password handling), and restrict both APIs and any sensitive assets. A client-only password field is **not** security.
5. If publicly reachable, use **persistent/store-backed rate limiting** and spend caps; in-memory throttle alone is unreliable on distributed/serverless instances. This is a deliberate exception where Redis/KV or provider edge WAF/rate limits may become necessary. Alternatively, leave the demo deployment protected/restricted.
6. Validate catalog IDs, request method/body, origin for POST, files, provider response, output URL, and download allowlist. Avoid open CORS.
7. Never accept arbitrary image URL/path from browser or arbitrary download URL. This prevents path traversal/SSRF.
8. Only use **approved/consented adult-person images**. No private client uploads in `/public`. Don't post photos, AI outputs, face data, or provider data URIs to telemetry/CI artifacts.
9. Communicate biometric/identity risks and avoid inappropriate claims about identity preservation or physical fit.
10. Enforce output limitations: FASHN CDN result URLs may expire after three days; don't promise permanent storage.
11. Handle provider 401/402/429/5xx, network errors, provider timeouts, bad/missing inputs, and moderation failures with safe messages.
12. Use `no-store` for sensitive dynamic endpoints and headers appropriate for restricting indexing of a protected demo (`noindex`), where useful.

### Should-have before external user pilot (outside POC)

- Authenticated user accounts + consent and revocation.
- Encrypted private uploads using signed short-lived URLs; background deletion and retention policy.
- Auditing/monitoring without sensitive content, cost controls, rate limiting, abuse prevention.
- Persistent prediction mapping, ownership checks, and webhook/queue architecture.
- Legal/compliance review for private person's image processing.

---

## 14. Git/GitHub workflow and CI

Use a straightforward, auditable workflow. The initial repository may have `main` only. For Codex feature development optionally:

```bash
# After initial scaffold is valid, if making a feature branch:
git switch -c feature/bridal-tryon-mvp

# Inspect changes before committing:
git status
git diff --check
git diff --stat

# Avoid staging .env.local or private photos:
git add .
git diff --cached --name-only

# Only after review:
git commit -m "feat: implement bridal virtual try-on proof of concept"
```

Do **not** push or deploy automatically without permission. For an initial `main` push if authorized:

```bash
git branch -M main
git push -u origin main
```

### GitHub Actions file `.github/workflows/ci.yml`

Trigger pull requests and pushes to `main` (optionally `develop`). CI requirements:

- `actions/checkout` and supported Node setup matching `.nvmrc`.
- pnpm setup/action and dependency cache where appropriate.
- `pnpm install --frozen-lockfile`.
- `pnpm lint`.
- `pnpm typecheck`.
- `pnpm test`.
- `pnpm build` with **mock mode** set and no FASHN key.
- Optional Chromium Playwright smoke tests on Linux runner after installing browser dependencies.
- No real provider calls, no secrets printed, no uploaded private photo artifacts.

### Local checks before PR

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build

# Optional full browser tests:
pnpm exec playwright install chromium
pnpm test:e2e

git diff --check
git status
```

Codex must run available checks, fix real failures, and report any check it could not execute. `pnpm build` must work even with an empty API key in **mock** mode.

---

## 15. Vercel deployment procedure

**Do not execute deployment without owner approval.** These are owner/Codex steps when ready:

1. Push approved code to the private GitHub repository.
2. Import `bridal-virtual-tryon-poc` at https://vercel.com/new .
3. Framework: Next.js; project root: repository root; package manager: pnpm (lockfile); Node version compatible with `.nvmrc`.
4. Set server-side environment variables in Vercel project settings:
   - `FASHN_API_KEY` = actual secret;
   - `TRYON_PROVIDER_MODE=live` **only for an explicitly protected demo**;
   - any required app-level protection keys, if used.
5. Set up Vercel Deployment Protection / access control and verify it covers API routes and images. **Never** deploy an unrestricted live-generation endpoint merely because the GitHub repo is private.
6. Deploy to preview and verify page loads, source images display, and backend API health.
7. Run smoke checks **without billable requests** first. After explicit approval, manually generate a real T01/T02 result from the deployed URL.
8. Test mobile browser, error handling, result link/download, expiration message, and protection against unauthorized access.
9. Confirm serverless Node runtime is used for file system reads and FASHN SDK; never `runtime = 'edge'` on the image loader or relevant routes.
10. Document deployed link and owner's ability to grant reviewer access. Do not expose a password/API key in README or commit history.

**Static assets caveat:** public images become publicly fetchable on an unprotected deployment. If real people's images must be confidential, use private storage and authenticated asset routes instead of `public/`; this changes the POC scope and requires approval.

---

## 16. Implementation phases and acceptance gates

Codex should complete work in this sequence and run relevant checks at each phase.

### Phase 0 — Inspect and establish baseline (P0)

- [ ] Inspect Git and project state; avoid overwriting existing work.
- [ ] Confirm Node/pnpm; scaffold appropriate Next.js app.
- [ ] Install dependencies, scripts, testing infrastructure, `.env.example`, `.nvmrc`.
- [ ] Ensure clean `pnpm lint`, `pnpm typecheck`, and initial `pnpm build`.

**Gate:** Local app starts; safe default mock mode builds with no API key.

### Phase 1 — Catalog and asset handling (P0)

- [ ] Typed person/dress records for all eight asset slots.
- [ ] Filters for Western and South Asian; full-body/portrait labels.
- [ ] Placeholder fallback when manual assets not provided.
- [ ] Strict allowlisted server file loading + safe typed errors.
- [ ] Unit tests for catalog/path/validation.

**Gate:** All selected photos/dresses load when present; missing files never result in live API call.

### Phase 2 — AI provider integration (P0)

- [ ] Server-only SDK client and provider abstraction.
- [ ] Full-body `tryon-max` flow with correct `model_image` and `product_image`.
- [ ] Portrait `product-to-model` flow with `face_reference`, `face_reference_mode` and category-specific prompt.
- [ ] `POST /api/try-on` job submission, quick response.
- [ ] `GET /api/try-on/[id]` status polling, typed response.
- [ ] Deterministic mock implementation and no-key handling.
- [ ] Mocked SDK tests for both models and all errors.

**Gate:** Mock end-to-end runs without credits. Real live calls are possible when configured, but not automatically executed by Codex.

### Phase 3 — Polished basic UI (P0)

- [ ] Elegant responsive layout and selection galleries.
- [ ] Visible category and photo-type tags.
- [ ] Correct button labels and mode disclaimers.
- [ ] Loading/queued/processing/error/completed states.
- [ ] Result image, expiry note, full-size link.
- [ ] Disabled buttons, deduplication, bounded polling, accessible announcements.

**Gate:** Usable on desktop and mobile; accurate portrait-vs-try-on claims; no fake live results.

### Phase 4 — Comparison, download, quality tools (P1)

- [ ] Accessible before/after comparison for true full-body results.
- [ ] Clearly different side-by-side layout for portrait mode.
- [ ] Safe authenticated result download, fallback full-size link.
- [ ] Improved error/retry-check UX and tasteful loading animation.
- [ ] Optional protected quality comparison mode.

**Gate:** User can inspect and save a completed real result without confusing modes.

### Phase 5 — Test coverage and release readiness (P0 + P1)

- [ ] Vitest API/routing/asset/behavior tests, no paid provider calls.
- [ ] Playwright mocked flow + mobile smoke tests where supported.
- [ ] GitHub Actions CI with lint, typecheck, tests, build.
- [ ] `README.md` includes full setup, image slots, env vars, safety notes, commands, known limitations, test matrix.
- [ ] Vercel instructions and protection checklist.
- [ ] All local validation commands pass or are explicitly reported as blocked with reason.

**Gate:** Repo is reviewable by owner and ready to deploy after credentials and approved photos are supplied.

### Phase 6 — Owner-approved real generation and client demo

- [ ] Owner adds approved 4 person + 4 dress photos (or at least T01–T04 inputs).
- [ ] Owner buys FASHN API credits and adds secret to `.env.local` and protected Vercel config.
- [ ] With explicit approval, run 4 priority real outputs and save human evaluation notes.
- [ ] Refine settings/prompts based on actual outputs only.
- [ ] Complete 16-combination matrix if budget approves.
- [ ] Demonstrate a *fresh* generation to the client, not only pre-rendered examples.
- [ ] Present limitations and potential future integration API contract.

**Gate:** Honest live result meets subjective client feasibility threshold. If South Asian multi-piece dress fidelity is insufficient, **record failure and compare providers** rather than falsely calling the demo production ready.

---

## 17. Troubleshooting playbook

| Symptom | Probable cause | Correct action |
| --- | --- | --- |
| `FASHN_API_KEY missing` | Live mode selected without key | Owner supplies `.env.local` key or switch to mock |
| 401 from provider | Invalid/expired key | Verify key in provider dashboard, do not log it |
| 402/insufficient credits | No balance | Owner buys API credits |
| 429 from provider | Rate limit | Stop aggressive polling; exponential backoff for transient status failures; keep bounded requests |
| `ASSET_MISSING` | Manual image not placed at catalog path | Copy/rename approved file; validate extension |
| ImageLoadError | Bad data URI or input | Verify MIME/data URI and asset type; inspect safe error metadata |
| Result image broken | Expired or unexpected output CDN URL | Show expiration/re-generate guidance; accept only official FASHN domains |
| Face seems different in portrait | Generative identity guidance imperfect | Test better portrait/`match_reference`; avoid guarantee |
| Dupatta/embroidery inaccurate | Model changed intricate outfit details | Better catalog photo, prompt A/B test, alternate source; document limitation |
| Vercel functions time out | Backend awaits generation | Use `run()` and separate browser polling `status()`, not server `subscribe()` |
| Build fails with no key | SDK constructed at import time | Instantiate lazily on API request; mock build should need no key |
| `next/image` rejects remote URL | Domain restrictions | Allow only `cdn.fashn.ai` and `media.fashn.ai` or use safe rendering approach |
| UI works locally, not deployed | Assets/env/runtime/protection mismatch | Check deployment logs sans secrets, env vars, committed approved assets, Node runtime |
| Duplicate generation charges | Repeated submission/retry logic | Disable during submit; distinguish status retry vs creating new job; add server guard |
| Portrait preview shows only top | Incorrect framing/product photo | Use complete outfit source, full-length prompt, `aspect_ratio: '3:4'` |

---

## 18. Future production integration (AFTER successful demo; not part of POC)

When client grants access to their website:

1. Extract stable API contract to their backend or call POC backend temporarily behind authentication.
2. Replace static catalog with product database/CDN, variant IDs, pricing, inventory, and collection metadata.
3. Add secure customer photo uploads with explicit consent, storage TTL, deletion, and access controls.
4. Add per-customer rate limits, quotas/credit budget, durable job storage, ownership, webhooks/queues for reliability.
5. Evaluate premium AI output quality on the client's actual South Asian inventory and model-to-model variation.
6. Add privacy policy/terms, moderation, abuse prevention, telemetry free of image/face PII, monitoring and error budgets.
7. Add admin tools only when demonstrated need exists.
8. Support user-selectable garment color/style variants after sourcing valid garment images.
9. Conduct UX studies and real-device tests; do not conflate virtual appearance with accurate sizing.
10. Determine whether alternative providers or fine-tuning would yield acceptable multi-piece garment fidelity at commercial cost.

**Do not prematurely implement the above in this POC.**

---

## 19. Code quality expectations and project completion deliverables

On implementation completion, the repository should include:

- [ ] `README.md` with purpose, screenshots only if actually generated/authorized, install/run instructions, file naming/asset manifest, env config, mode explanations, privacy and AI limitations, troubleshooting, deployment steps.
- [ ] Typed Next.js app and REST endpoints, fixed catalog, service abstraction, live FASHN integration, mock provider.
- [ ] Responsive bridal UI, empty states, progress, result, truthful portrait/full-body labels.
- [ ] End-to-end mock mode available without API credits.
- [ ] Unit and (where possible) browser tests that do not spend credits.
- [ ] Typecheck, lint, unit test, and production build scripts all pass.
- [ ] GitHub Actions CI that cannot access live FASHN credits.
- [ ] `.env.example`, `.nvmrc`, `.gitignore` protections; no committed secrets/private sample images.
- [ ] Clear results and limitations log (`docs/quality-test-results.md` or README section), without pretending live tests were run if they were not.
- [ ] Optional P1 before/after slider, secure download endpoint, polish.
- [ ] `IMPLEMENTATION_PLAN.md` retained in repo so future Codex sessions can refer back.

**Accept as a complete coding deliverable without real photos/key only if** code, mocked flow, docs, tests, build, and future live configuration path are all in place. Mark live AI output testing as **not yet verified** until owner supplies assets/credits and authorizes a paid call.

### Final report Codex should return

```
Implementation complete / partial: <truthful status>
Branch / commit(s): ...
What was built: ...
Commands run + actual results: pnpm lint / typecheck / test / build / test:e2e
Mock mode tested: yes/no
Live FASHN calls executed: yes/no (only if owner explicitly approved)
Remaining owner actions: add approved sample photos, FASHN API key/credits, protected Vercel deploy
Known limitations: ...
Next recommended step: T01 real generation after explicit approval
```

---

## 20. Copy-paste Codex kickoff instructions

### 20.1 Owner places this Markdown in the repository

After downloading this file, copy it to the root of the cloned GitHub repo and name it `IMPLEMENTATION_PLAN.md`. For a typical local Downloads folder:

```bash
cd /path/to/bridal-virtual-tryon-poc
cp ~/Downloads/BRIDAL_VIRTUAL_TRYON_CODEX_IMPLEMENTATION_PLAN.md ./IMPLEMENTATION_PLAN.md
ls -l IMPLEMENTATION_PLAN.md
```

If it is already called `IMPLEMENTATION_PLAN.md`, just copy it under that name. Codex can scaffold around this file via Case B in §3.2.

### 20.2 Start Codex

If installed:

```bash
cd /path/to/bridal-virtual-tryon-poc
codex
```

If not installed, official CLI installation is commonly:

```bash
npm install -g @openai/codex@latest
codex --version
codex
```

Authenticate/confirm the Codex CLI through its interactive instructions. If project settings offer approval modes, use one that allows safe code changes/tests without silent paid API execution or external deployment.

### 20.3 First prompt to paste into Codex

> Read `IMPLEMENTATION_PLAN.md` fully and treat it as the authoritative implementation specification. Build this standalone `bridal-virtual-tryon-poc` Next.js application end-to-end **in the current repo**. Inspect existing files first and scaffold safely even though the plan file already exists. Implement the catalog, safe image-loading, FASHN model routing (`tryon-max` for full-body; `product-to-model` + `face_reference` for portraits), server-side REST endpoints and status polling, a beautiful responsive UI, a deterministic clearly labeled no-charge mock mode, tests, scripts, README, and CI. Follow the phased acceptance gates in the document. **Do not make paid API calls, buy credits, push code, or deploy without my explicit authorization.** Real photographs and the FASHN key may not exist yet: gracefully support that state without faking live results. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`, plus Playwright smoke tests if feasible. Fix errors and finish with a concise report of what passed and exactly what I need to supply for the first genuine AI generation. Work through all milestones rather than stopping after scaffolding.

### 20.4 Optional follow-up prompt when approved images and API key are added

> The 8 approved demo photos are now present in the documented paths, and live FASHN credentials are configured privately. Verify asset readiness without exposing the API key. **Do not create billable predictions until I explicitly authorize a test.** Then begin with T01 and T02 only, record actual results and costs, inspect quality, and propose carefully scoped changes if either South Asian or Western garment fidelity is inadequate.

---

## 21. Official references / verification links

The details above were checked against these provider/framework pages on **15 October 2026**. API capabilities, SDK signatures, model life-cycle stages, credit costs, and Next.js CLI behavior can change; Codex should prefer currently installed SDK typings/current official docs when implementing.

1. Next.js CLI / scaffold flags — https://nextjs.org/docs/app/api-reference/cli/create-next-app
2. Next.js installation, Node requirements, lint scripts — https://nextjs.org/docs/app/getting-started/installation
3. FASHN API setup/key/credits — https://docs.fashn.ai/getting-started/api-setup
4. FASHN official TypeScript SDK (`run`, `status`) — https://docs.fashn.ai/sdk/typescript
5. FASHN Next.js quickstart — https://docs.fashn.ai/guides/nextjs-quickstart
6. FASHN Try-On Max inputs, quality tiers, and limits — https://docs.fashn.ai/api-reference/tryon-max
7. FASHN Product to Model face reference and limits — https://docs.fashn.ai/api-reference/product-to-model
8. FASHN prediction states/CDN URL expiry/error handling — https://docs.fashn.ai/api-overview/api-fundamentals
9. FASHN on-demand pricing/credits — https://help.fashn.ai/plans-and-pricing/api-pricing
10. Optional official FASHN coding agent skill — https://docs.fashn.ai/getting-started/agent-skill
11. Codex CLI (OpenAI) — https://developers.openai.com/codex/
12. OpenAI Codex project planning guidance — https://developers.openai.com/cookbook/articles/codex_exec_plans

---

## Final non-negotiable checklist

- **Repo:** `bridal-virtual-tryon-poc`
- **Stack:** Next.js App Router + React + TypeScript + Node.js Route Handlers + Tailwind + pnpm.
- **AI:** FASHN Try-On Max (full-body); Product-to-Model + `face_reference` (portrait).
- **Garments:** Western gowns + South Asian lehengas/bridal ensembles.
- **Photos:** Manual, both full-body and portrait; no camera.
- **Database:** None; typed static catalog.
- **Backend:** Submit job, poll status, secure output; FASHN key server-side.
- **Mock mode:** Required; no paid requests in CI or without explicit approval.
- **Security:** Private approved images only; protected deployment + valid server-side guards.
- **Delivery:** Fully coded repo, attractive UI, tests, CI, README, deployment instructions, honest limitations.
- **Primary goal:** Convincing **real** demonstration to earn access to the client's existing website, not pretend the POC solves accurate garment fitting.

**END OF IMPLEMENTATION PLAN**
