# Live quality evaluation log

No live FASHN calls have been made. No model quality, credit consumption or generation-time claim has been validated. Mock illustrations are not AI results.

Four [starter inputs](demo-image-sources.md) now occupy the `01` slots. The people are fictional AI-generated adults; the Western dress is a layered historical gown rather than the planned simple modern gown. For any authorized run, record whether these fixtures or replacement studio images were used. Results with these fixtures cannot establish real-person identity preservation or satisfy the simple modern gown benchmark by themselves.

Default configuration for future authorized tests: one PNG, fast/1K; `tryon-max` for full-body and `product-to-model` + `match_reference`, `3:4` for portraits. The SDK documentation compatibility caveat is recorded in the README.

| Test | Person ID | Outfit ID | Model | Live status |
| --- | --- | --- | --- | --- |
| T01 | person-full-01 | dress-western-01 | tryon-max | Not run |
| T02 | person-full-01 | dress-south-asian-01 | tryon-max | Not run |
| T03 | person-portrait-01 | dress-western-01 | product-to-model | Not run |
| T04 | person-portrait-01 | dress-south-asian-01 | product-to-model | Not run |
| T05 | person-full-01 | dress-western-02 | tryon-max | Not run |
| T06 | person-full-01 | dress-south-asian-02 | tryon-max | Not run |
| T07 | person-full-02 | dress-western-01 | tryon-max | Not run |
| T08 | person-full-02 | dress-western-02 | tryon-max | Not run |
| T09 | person-full-02 | dress-south-asian-01 | tryon-max | Not run |
| T10 | person-full-02 | dress-south-asian-02 | tryon-max | Not run |
| T11 | person-portrait-01 | dress-western-02 | product-to-model | Not run |
| T12 | person-portrait-01 | dress-south-asian-02 | product-to-model | Not run |
| T13 | person-portrait-02 | dress-western-01 | product-to-model | Not run |
| T14 | person-portrait-02 | dress-western-02 | product-to-model | Not run |
| T15 | person-portrait-02 | dress-south-asian-01 | product-to-model | Not run |
| T16 | person-portrait-02 | dress-south-asian-02 | product-to-model | Not run |

Run T01 first, T02 second, then T03/T04 only with the agreed budget. The remaining matrix and higher-quality comparisons are optional paid evaluations requiring owner approval. Automated mocked routing tests cover all 16 combinations without representing quality.

For every authorized run, record:

```text
Test / date / operator:
Approval and approved budget:
Person / outfit IDs and consent confirmation (no private image content):
Provider prediction ID (keep private if needed):
Model / generation mode / resolution / output count:
Actual terminal status / safe failure category:
Submission-to-completion time:
Actual credits / dashboard cost:
Face resemblance: Pass / Needs improvement / Fail + notes
Color and silhouette: Pass / Needs improvement / Fail + notes
Embroidery and details: Pass / Needs improvement / Fail + notes
Blouse / skirt / dupatta coherence: Pass / Needs improvement / Fail / N/A
Gown neckline / hemline coherence: Pass / Needs improvement / Fail / N/A
Hands / arms / anatomy: Pass / Needs improvement / Fail + notes
Distortion / cloning / background artifacts: Pass / Needs improvement / Fail
Head-to-toe framing (portrait): Pass / Needs improvement / Fail / N/A
Attractiveness at normal viewing size: Pass / Needs improvement / Fail
Latency and cost suitability: Pass / Needs improvement / Fail
Overall controlled-demo suitability and next action:
```

Save approved outputs privately before their URLs expire. Do not attach face photographs, provider data URIs or private outputs to CI artifacts or public commits. A beautiful image does not establish realistic garment fit or measurements. Record multi-piece fidelity failures honestly; consider provider comparison only after evidence and budget approval.
