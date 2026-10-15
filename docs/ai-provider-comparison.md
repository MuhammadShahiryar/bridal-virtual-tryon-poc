# AI provider comparison for Bridal Virtual Try-On

Research date: **15 October 2026**.

This document records the provider research discussed with the repository owner. Prices and features are snapshots of public provider documentation and can change. No paid comparison was performed. No alternative provider was integrated, and the application still uses FASHN in live mode and a no-charge simulation in mock mode.

## Recommendation in plain English

There are credible alternatives to FASHN, but the research does not establish a provider that is better in every respect. A lower advertised price or an attractive example image does not establish better results for bridal outfits.

**Keep the existing FASHN integration as the baseline. Test Gemini Nano Banana 2.1 as the first alternative, followed by FLUX Virtual Try-On Pro for full-body clothing transfer.** Consider OpenAI GPT Image 2.5 Sunburst when detailed editing instructions are a priority. These are candidates to evaluate, not measured quality rankings.

Full-body try-on and portrait-based bridal previews may have different winning providers. Do not replace the current integration solely on the basis of advertised pricing.

## What the provider does in this application

The website handles choosing a person and outfit, submitting a request, displaying progress, comparing pictures and downloading the result. In live mode, an external AI service creates the actual image. Its API is the connection through which our server sends the pictures and receives the result.

The [implementation plan](../BRIDAL_VIRTUAL_TRYON_CODEX_IMPLEMENTATION_PLAN.md) explicitly selected FASHN for two separate workflows:

| Workflow | Current implementation | Intended behavior |
| --- | --- | --- |
| Full-body photograph | FASHN `tryon-max` | Transfer the outfit onto the existing person, attempting to retain appearance and pose |
| Portrait photograph | FASHN `product-to-model` with `face_reference` | Create a new full-length fashion image guided by the reference face; the original body, pose and background are not preserved |

The current settings request one output at fast/1K quality. Both integrations are implemented, but real provider generation and quality remain unverified. Mock success only demonstrates application behavior.

Neither workflow measures the person or establishes whether the real dress will physically fit. See [Try-On Max](https://docs.fashn.ai/api-reference/tryon-max) and [Product to Model](https://docs.fashn.ai/api-reference/product-to-model) for the documented service behavior.

## Main alternatives and pricing

All amounts below are **US dollars**, before taxes, application hosting, storage and repeated attempts. Prices refer to the stated model and settings, not every product sold by that company. Output resolution, aspect ratio, input size and processing mode can change the bill. A 1K label is not a guarantee of identical dimensions or quality across providers.

| Provider / model | Published price checked | Documented capabilities and reason to consider it | Important limitation for this project |
| --- | --- | --- | --- |
| **FASHN: our current fast/1K settings** | **$0.075** per full-body output; **$0.30** per portrait output with face reference. Minimum on-demand purchase: **$7.50** for 100 credits | Dedicated fashion workflows, including a separate face-reference workflow; already integrated | Portrait pricing includes a face-reference surcharge. Bridal quality is untested. [Official pricing](https://help.fashn.ai/plans-and-pricing/api-pricing) |
| **Google Gemini Nano Banana 2.1** | Image-output component: **$0.0336 at 1K**, **$0.0504 at 2K**, about **$0.113 at 4K**, plus input and any text/thinking charges at Standard rates | Image creation, conversational editing and multiple reference images; a candidate for both workflows through instructions | Requires workflow-specific prompting and evaluation. General editing capability is not proof of accurate dress transfer. [Pricing](https://ai.google.dev/gemini-api/docs/pricing), [model documentation](https://ai.google.dev/gemini-api/docs/models/gemini-nano-banana-2.1) |
| **OpenAI GPT Image 2.5 Sunburst** | No single fixed per-picture price. Standard image-input rate: **$8 per million image tokens**; image output: **$30 per million tokens**; text input also billed | Generates and edits pictures from text and image inputs; OpenAI positions it for editing precision | A token is a unit of information processed by the model. Actual cost depends on the request and settings and must be measured; bridal fidelity is untested. [Official model and pricing](https://developers.openai.com/api/docs/models/gpt-image-2.5-sunburst) |
| **FLUX Virtual Try-On Pro through fal.ai** | fal's published example: **$0.0475** for two 1024×1024 inputs and one 1024×1024 output. Other sizes cost differently | Dedicated person-plus-garment workflow with written styling instructions | Person input capped at 2 megapixels and garment input at 1; our originals need resizing. Multiple garments must be combined into one reference. No equivalent dedicated portrait-face workflow is documented on this endpoint. [Pricing](https://fal.ai/models/fal-ai/flux-pro/v1/vto), [input requirements](https://fal.ai/models/fal-ai/flux-pro/v1/vto/api) |
| **fal.ai image-apps-v2 Virtual Try-On** | **$0.04 per image** | Two-image try-on, pose-preservation control and documented 4K output | Worth evaluating as a budget option; resolution alone does not establish embroidery or face accuracy. Its documented inputs do not establish a dedicated portrait-face workflow. [Pricing](https://fal.ai/models/fal-ai/image-apps-v2/virtual-try-on), [features](https://fal.ai/models/fal-ai/image-apps-v2/virtual-try-on/api) |
| **ModelsLab Fashion API** | Advertises **$0.02 per try-on**, drawn from a subscription starting at **$21/month**, with about 1,050 try-ons in that plan | Supports upper-body garments, lower-body garments and dresses; low advertised generation price | Monthly commitment can outweigh savings for occasional testing. Its documented clothing workflow does not establish our complete portrait-based bridal-preview behavior. [Official pricing and features](https://modelslab.com/fashion-api) |
| **Google Cloud Virtual Try-On: `virtual-try-on-001`** | **$0.06 per output image** | Dedicated person-and-clothing image workflow | Already deprecated; current platform documentation lists retirement on **15 March 2027**. Confirm a supported replacement before choosing it as a new foundation. [Pricing](https://cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing), [model lifecycle](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/vto/virtual-try-on-001?hl=en) |

For FASHN, one on-demand credit costs $0.075. Our full-body output uses one credit; our portrait output uses one base credit plus three face-reference credits. Higher resolutions and generation-quality settings can increase the cost. [FASHN pricing rules](https://help.fashn.ai/plans-and-pricing/api-pricing)

Google Gemini image generation and Google Cloud's dedicated Virtual Try-On model are separate options. The lifecycle warning above refers to the named Cloud endpoint, not Gemini Nano Banana 2.1. The Cloud page notes that its retirement dates concern that platform's support and do not necessarily determine Gemini API availability.

fal.ai is a hosting/API platform offering multiple models, not one single try-on model. Each endpoint has its own inputs, prices and capabilities. Using FASHN through another platform would not, by itself, establish a different underlying model or better quality.

## Understanding the real bill

The most useful measure is **cost per acceptable result**, including paid attempts that produce an image we cannot use. This is different from a provider request that fails technically; providers have their own failure-billing rules.

For illustration, a $0.04 service needing four paid attempts costs $0.16 for one acceptable result. A $0.075 service that produces an acceptable result on its first attempt would cost less in that example. This is arithmetic, not a measured success rate.

At the documented settings, these are calculated examples for 1,000 outputs, assuming no repeated attempts:

| Configuration | Calculated charge / cost component |
| --- | ---: |
| Current FASHN full-body, fast/1K | $75 |
| Current FASHN portrait with face reference, fast/1K | $300 |
| Gemini Nano Banana 2.1, Standard 1K image output | $33.60 **plus inputs and any text/thinking charges** |
| fal image-apps-v2 | $40 |
| FLUX Pro using fal's exact published example each time | $47.50 |

These calculations use the prices linked in the comparison table. They are not quotes, measured bills or equal-quality comparisons. For ModelsLab, consider the monthly subscription and included allowance, rather than multiplying $0.02 and assuming that is the only payment. For OpenAI, measure actual request usage before assigning a per-result estimate.

Minimum top-ups, unused credits, subscriptions, retries, higher-resolution results and engineering work all affect total cost. Do not use lower-cost asynchronous batch pricing to estimate an interactive user's waiting experience without separately checking how that mode operates.

## Quality, features, speed and reliability

We have no measured bridal quality scores for any provider, including FASHN. Do not publish star ratings or claim a winner based on marketing examples. Check the following with the same source pictures:

| Dimension | What a useful result must demonstrate |
| --- | --- |
| Outfit fidelity | The actual neckline, sleeves, colour, pattern and hem remain recognizable |
| Fine details | Embroidery, lace and ornament placement are not replaced with invented decoration |
| Multi-piece outfit | The blouse, skirt and dupatta remain coherent and visible together |
| Face resemblance | The person remains recognizable without an unintended identity change |
| Anatomy | Hands, limbs, body proportions and garment boundaries are plausible |
| Full-body behavior | Pose and background changes are assessed against the intended transfer workflow |
| Portrait behavior | Newly generated body/pose/background are disclosed, and face resemblance is assessed separately |
| Framing and resolution | The outfit is not cropped; increased output size preserves useful detail |
| Editing freedom | Requested styling or background changes do not silently redesign the garment |
| Speed and reliability | Measure end-to-end waiting time, queue delays, errors and repeat attempts |
| Service continuity | Check supported model versions, retirement dates, quotas and upgrade requirements |

FASHN publishes approximate processing times of 10 seconds for fast/1K, with face reference typically adding about 20 seconds. Those are provider estimates, not measurements or service guarantees. No comparable latency test has been performed here. [Try-On Max timing](https://docs.fashn.ai/api-reference/tryon-max), [portrait timing](https://docs.fashn.ai/api-reference/product-to-model)

The included [downloaded samples](demo-image-sources.md) have documented synthetic artifacts and photographic limitations. Use clean approved studio references for formal evaluation, including a simple modern gown and a complete lehenga. Otherwise input problems can be mistaken for provider problems.

## Privacy and control

Hosted services receive the images submitted for processing. Training policy, retention, logging, regional processing and contractual protections are separate questions.

| Option | Public policy finding |
| --- | --- |
| FASHN | Says customer content is not used to train or improve models without a separate express opt-in. Request records and outputs have their own retention rules. [Policy](https://docs.fashn.ai/api-overview/data-retention-privacy) |
| Google Gemini paid tier | Standard paid pricing tables mark content as not used to improve Google's products. Free and other tiers can have different terms; do not transfer that assurance to every tier. [Pricing terms](https://ai.google.dev/gemini-api/docs/pricing) |
| OpenAI API image endpoints | List no training use, with standard abuse-monitoring retention generally 30 days. Zero Data Retention has eligibility and exceptions; it must not be assumed to be enabled. [Data controls](https://developers.openai.com/api/docs/guides/your-data) |
| Other hosted endpoints | This research did not establish equivalent retention and training commitments for every model/platform combination. Verify the applicable terms before submitting identifiable customer photographs. |
| Model on infrastructure we control | Can offer greater control over image handling if configured accordingly; requires our own access controls, storage/deletion policies and operational maintenance |

**Not used for training does not mean nothing is retained.** Any real adult's permission must cover the chosen processing and display. Changing providers means reviewing the applicable terms again.

## Running a model ourselves

Downloading an openly available model is an alternative to paying a hosted image API. It does not make the complete service free: suitable GPU computing, setup, maintenance and monitoring still cost money or engineering time.

- FASHN publishes [FASHN VTON v1.5](https://github.com/fashn-AI/fashn-vton-1.5) under Apache-2.0 and lists third-party components. Review the full dependency and model terms before commercial use. This is a separate model, not a local copy of the current hosted Try-On Max and portrait service.
- [IDM-VTON](https://github.com/yisol/IDM-VTON) publishes code and checkpoints under CC BY-NC-SA 4.0.
- [CatVTON](https://github.com/Zheng-Chong/CatVTON) likewise states noncommercial licensing. Availability for download does not establish commercial permission.

For the current small proof of concept, self-hosting would introduce substantial infrastructure work beyond the existing Next.js application. Consider it later if measured volume, privacy requirements or customization justify that work.

## Older recommendations to avoid following blindly

The fal endpoint for **Kling Kolors Virtual Try-On v1.5** is currently marked deprecated and no longer supported, although older comparison articles still recommend it. Do not integrate that endpoint based only on those articles. [Current endpoint status](https://fal.ai/models/fal-ai/kling/v1-5/kolors-virtual-try-on)

Likewise, confirm the replacement and lifecycle for Google Cloud's deprecated `virtual-try-on-001` before treating it as a long-term choice.

## Proposed evaluation and decision process

This is a proposed process, **not authorization for purchases or paid calls**.

1. Keep FASHN as the baseline and agree on a spending cap and intended inputs with the owner.
2. Select identical approved person and garment references for Western and South Asian cases. Preserve originals and make only the format/size preparations each provider requires; record those differences.
3. Compare full-body transfer using FASHN, Gemini Nano Banana 2.1 and FLUX Pro. Repeat each selected case rather than choosing a single lucky result.
4. Evaluate portrait previews separately using FASHN and a prompted Gemini workflow; optionally add OpenAI Sunburst. Do not assume an endpoint that expects an existing body photo can directly replace a face-reference workflow.
5. Record outfit accuracy, face resemblance, anatomy, framing, elapsed time, paid attempts and actual charges. Retain failed-quality outputs in the assessment, rather than reporting only the best pictures.
6. Select a provider per workflow based on acceptable-result cost and the required quality. Keep the existing implementation until the alternative passes relevant checks.

Use the rubric in [quality-test-results.md](quality-test-results.md). Its live rows remain **Not run**. Record model/version, settings and input changes for comparisons so later results remain interpretable.

## What switching means for the existing project

The current provider abstraction allows another implementation, but changing only the API key will not switch services. The existing gallery and much of the UI can remain. Development would need to cover:

- Provider credentials, request construction, input preparation and the two workflow behaviors.
- Job submission, progress/status, timeouts, error handling and duplicate-spending protections.
- Trusted output hosts, image retrieval/download rules and any result-storage differences.
- Mock and automated tests, environment documentation and live quality evaluation.

No provider migration, paid generation, purchase or deployment was performed as part of this research. FASHN remains the implemented live provider; mock mode remains available without AI charges.
