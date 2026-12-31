# Beginner guide: photographs, FASHN, paid testing and protected deployment

Follow this order: **prepare photographs → configure FASHN → approve a small local test → deploy a protected demo later**. Complete steps 1–3 first. Deployment is not required for testing on your computer.

These are instructions and example approval messages. Saving this guide does not authorize purchases, paid AI calls, pushes or deployments.

For a free practice run, use the [mock testing guide](testing-guide.md). Mock mode requires no photographs, account, API key or credits. Real generation uses FASHN's hosted models; you do not need to download a model or supply an OpenAI, Gemini or Claude key.

## 1. Prepare four photographs

**Already done for a starter run:** four downloaded samples are included in the folders below. You can skip copying files and continue to step 2. The people are fictional AI-generated adults; the outfits are photographs of mannequins. See [sources, licenses and limitations](demo-image-sources.md). Four optional second-sample slots still show illustrations. No paid AI tests have been run.

The samples let you explore the workflow, but a clean modern gown and better studio references are still needed for formal quality evaluation. Keep the source credits with shared images or adaptations as described in the source document.

Choose adult-person photographs and garment photographs you have permission to use. Permission must cover sending identifiable photographs to the AI service. Before deployment, also confirm they are suitable for the restricted online demo. Keep private customer images out of this public-assets design.

Start with these files inside your `bridal-virtual-tryon-poc` project:

| Photograph | Exact filename | Folder inside the project |
| --- | --- | --- |
| One full-body adult reference (included fictional sample) | `fullbody-01.png` | `public/demo/people/` |
| One clear portrait showing the adult's face | `portrait-01.jpg` | `public/demo/people/` |
| One complete Western wedding gown | `western-gown-01.jpg` | `public/demo/dresses/` |
| One complete South Asian bridal outfit | `south-asian-lehenga-01.jpg` | `public/demo/dresses/` |

In Finder or your editor, open the project folder, then `public`, then `demo`, then the appropriate `people` or `dresses` folder. Copy the approved photos there and rename them exactly as shown, including lowercase letters and hyphens.

- Keep each file no larger than 10 MiB (roughly 10 MB). The first full-body reference uses PNG; the other paths use JPEG. A file's actual format must match its extension. On a Mac, use Preview's **File → Export → Format** to convert a replacement if needed; renaming a HEIC or PNG file to `.jpg` does not convert it. To change a slot's format, also update its fixed path in `src/lib/catalog.ts`.
- For full-body photos, show the standing person clearly, preferably including the feet. For portraits, keep the face clear and well lit.
- Show the entire gown. For the South Asian outfit, show the coordinated blouse, skirt/lehenga and dupatta together.
- Avoid tiny, blurry or heavily filtered images, major obstructions and extreme crops. Do not stretch the image.

These four files cover the first four live test types. Later, add the second samples: `fullbody-02.jpg`, `portrait-02.jpg`, `western-gown-02.jpg` and `south-asian-lehenga-02.jpg` in their corresponding folders. The [complete asset manifest](operations.md#add-approved-images) lists all eight slots.

Reload the app after adding files. Selected files should show photographs instead of illustrations. Other missing slots may still show placeholders; you can test a valid selected pair without supplying every slot.

## 2. Create your FASHN account and API key

An **API key** is a private credential allowing this application to use your FASHN account. **Credits** are the prepaid balance spent on generated images.

1. Visit [app.fashn.ai](https://app.fashn.ai/) and create an account or sign in.
2. Open **Billing** and select the **FASHN API** tab.
3. Review the on-demand API credit option and checkout total, then purchase only the amount you choose.
4. Open the **Developer API dashboard**.
5. Click **Create new API key** and copy the key privately. FASHN says the key cannot be viewed again after closing its window.

FASHN requires API credits before key creation. API credits are separate from its regular app subscription. See the [official API setup instructions](https://docs.fashn.ai/getting-started/api-setup).

At the 15 October 2026 documentation check, on-demand credits were listed at US$0.075 each, with a minimum purchase of 100 credits for US$7.50. This is the purchase minimum, not the cost of a single test. Check the [current API pricing](https://help.fashn.ai/plans-and-pricing/api-pricing) and checkout before paying.

## 3. Save private settings locally

On a Mac, press **Command+Space**, type **Terminal**, and press Enter.

Move Terminal into the project folder. One way is to type `cd` followed by a space, drag the project folder from Finder into Terminal, then press Enter. To confirm the folder, run:

```bash
pwd
```

The printed path should end with `bridal-virtual-tryon-poc`. Generate a signing secret:

```bash
openssl rand -hex 32
```

This prints a long random string. Copy it. The signing secret lets the application verify temporary access to each result; it is different from your FASHN API key.

Open the project's `.env.local` file in your code editor. It is in the same folder as `package.json`. A filename starting with a dot can be hidden in Finder; **Command+Shift+Period** toggles hidden files. If the file is missing, copy `.env.example` to `.env.local` without overwriting an existing local configuration.

Configure these four lines:

```dotenv
FASHN_API_KEY=PASTE_YOUR_REAL_FASHN_KEY_HERE
TRYON_PROVIDER_MODE=mock
DEMO_SESSION_SECRET=PASTE_THE_RANDOM_STRING_HERE
DEMO_DEPLOYMENT_PROTECTED=false
```

Replace the two placeholders with the actual values and save. Keep `mock` at this stage so readiness can be checked without spending. The signing secret must be at least 32 characters; the command above produces 64 hexadecimal characters.

Keep credentials in this ignored file. Do not paste them into chat, screenshots, source files or GitHub. You can verify the ignore rule without printing the contents:

```bash
git check-ignore .env.local
```

Expected output: `.env.local`.

Now tell the implementation agent:

> The photographs and FASHN key are ready. Check readiness without spending.

That message authorizes a readiness check only. It does not authorize paid generation or deployment.

## 4. Approve a small first paid test

After readiness is confirmed, an example approval is:

> I authorize T01 and T02 only: one image each, fast/1K, maximum two credits total. Do not retry automatically, run portrait tests or deploy.

| Test | Photo and outfit | Configured credit estimate |
| --- | --- | --- |
| T01 | Full-body 01 + Western gown 01 | 1 credit |
| T02 | Full-body 01 + South Asian outfit 01 | 1 credit |
| T03 — approve separately | Portrait 01 + Western gown 01 | 4 credits |
| T04 — approve separately | Portrait 01 + South Asian outfit 01 | 4 credits |

The first two tests total approximately US$0.15 at the listed on-demand rate. All four priority tests total 10 credits, approximately US$0.75, excluding repeats and any checkout charges. Portrait generation includes the face-reference surcharge. Actual account billing is authoritative. See [Try-On Max](https://docs.fashn.ai/api-reference/tryon-max) and [Product to Model](https://docs.fashn.ai/api-reference/product-to-model) for current model charges.

Use the [quality log](quality-test-results.md) to record actual results, time, credits and observations. No live quality test has been recorded as successful yet.

## 5. Run the authorized tests on your computer

With spending approval in place:

1. In `.env.local`, change `TRYON_PROVIDER_MODE=mock` to `TRYON_PROVIDER_MODE=live`. Keep `DEMO_DEPLOYMENT_PROTECTED=false` for local development.
2. Stop a running development server with **Ctrl+C** in its Terminal.
3. From the project folder, run:

```bash
pnpm dev
```

Use this plain command so `.env.local` controls the mode. The earlier `TRYON_PROVIDER_MODE=mock FASHN_API_KEY= pnpm dev` command forces simulation even when the file says `live`.

4. Open <http://localhost:3000> and reload. Use the address printed by Next.js if it uses a different port.
5. Confirm **LIVE MODE** is visible and no configuration or missing-file error is shown.
6. Select **Full-body · 01** and **The classic gown**, then click **Try On This Dress** once for T01. This click requests a paid image.
7. Wait for the result. Download it and inspect the face, hands, gown silhouette, neckline, hemline and overall appearance.
8. If T02 is approved, select **The bridal lehenga** and generate once. Inspect the blouse, skirt, embroidery and dupatta as well as the person.
9. Record findings in the quality log. Approve portrait tests separately before generating T03/T04.

If the wait times out, choose **Retry Checking Status** to check the existing job. It does not start a new generation. If submission fails without returning a job ID, have the operator check the FASHN dashboard before submitting again. Leaving the page or stopping polling does not cancel/refund provider work.

For portraits, use **Generate Bridal Look**. The result is a newly generated image guided by the face reference; original body shape, pose and background are not preserved. Neither workflow predicts sizing or tailoring accuracy.

Save wanted outputs before provider links expire, typically after about three days. After your approved tests, switch `.env.local` back to `mock`, restart the server and reload the browser if you want further no-charge practice.

## 6. Authorize code publication and create a Vercel account

Deployment means making the app available through an internet address. Do this after the local results are acceptable.

An example limited approval is:

> I authorize you to review, commit and push the project to my private GitHub repository and help deploy a protected mock demo on Vercel. Do not enable paid generation online yet.

Before a push, check that the GitHub repository is private and `.env.local`, credentials and private photographs are excluded. Only approved non-private demo assets belong in this project's `public/` directory.

Create a [Vercel account](https://vercel.com/signup) using GitHub. Once the approved code is pushed, use **Add New → Project**, import `bridal-virtual-tryon-poc`, and use Next.js with the repository root and Node 24. Review account-plan and hosting charges before selecting paid features. See [Vercel's Git deployment guide](https://vercel.com/docs/git).

Configure protection in the next step before the first deployment containing real samples. Initially keep `TRYON_PROVIDER_MODE=mock`, omit the FASHN key from hosting and leave `DEMO_DEPLOYMENT_PROTECTED=false`.

## 7. Protect the online demo before sharing it

Before importing/deploying, configure the team's default Deployment Protection if available. Then verify the project's **Settings → Deployment Protection** uses:

- **Vercel Authentication** as the protection method.
- **All Deployments** as the protection scope.

Vercel's documentation checked on 15 October 2026 says All Deployments covers preview and production addresses; Standard Protection can leave production domains public. Vercel Authentication and Password Protection are different features with different availability/charges. Review the [current protection documentation](https://vercel.com/docs/deployment-protection). If the required protection cannot be configured, stop before deploying real samples or enabling live generation and ask for help.

Deploy the protected mock version first. Open a private/incognito browser window while logged out, and check these paths on both the intended site address and any additional deployment/production addresses:

| Address to open | Expected logged-out behavior |
| --- | --- |
| The site's homepage | Access/login required before content is shown |
| The same address followed by `/api/health` | Access/login required before API content is shown |
| The same address followed by `/demo/people/fullbody-01.png` | Access/login required before the reference image is shown |

Check them before signing in to that private window. If any content opens publicly, resolve access protection first. A private GitHub repository does not make the deployed website private.

After signing in with authorized access, test the mock workflow and download. Grant access only to intended reviewers using the hosting provider's supported access controls.

## 8. Enable paid generation online only after verification

The hosted app does not receive your ignored local `.env.local` file. In the Vercel project, open **Settings → Environment Variables** and add:

| Variable | Value |
| --- | --- |
| `FASHN_API_KEY` | Your real private FASHN API key |
| `TRYON_PROVIDER_MODE` | `live` |
| `DEMO_SESSION_SECRET` | A private random secret, generated using the earlier command and kept stable across this deployment's instances |
| `DEMO_DEPLOYMENT_PROTECTED` | `true`, only after the protection checks pass |

Select only the environment approved for the restricted demo. For a main-branch production demo, choose Production; keep other environments in mock mode until separately configured and protected. Store credentials as Secret values where the dashboard supports that choice. Never prefix them with `NEXT_PUBLIC_`.

Redeploy after saving. Environment changes apply to new deployments, not existing ones. See [Vercel's environment-variable instructions](https://vercel.com/docs/environment-variables).

`DEMO_DEPLOYMENT_PROTECTED=true` records an operator's verification; it does not enable access protection itself. Before inviting reviewers, check hosting rate/usage controls and available provider credit controls with the operator. The app's in-memory throttle is not a durable public spending limit.

Obtain approval for the separately scoped online paid test, then verify the protected site and sample/API access again. Recheck old deployment addresses too; changing environment variables does not remove older deployments. Deploying the app does not authorize an unlimited number of generations.

## Useful companion documents

- [Operations guide](operations.md): prerequisites, command reference, full asset manifest, API, security boundaries and troubleshooting.
- [Testing guide](testing-guide.md): automated checks, browser debugging, manual smoke checks and free mock API examples.
- [Implementation report](implementation-status.md): what is implemented, checks actually run and limitations still requiring live verification.
- [Quality log](quality-test-results.md): T01–T16 matrix and human review template.

Your first message after setup can simply be: **“The photographs and key are ready; check readiness without spending.”**
