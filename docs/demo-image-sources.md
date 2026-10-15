# Included demo images

Four sample inputs were downloaded on 15 October 2026 at the owner's request. They are stored locally, so the running app does not depend on external image hosts. No paid image generation or FASHN call was made. The four optional `02` slots retain their illustration fallbacks.

The app labels the two included people **AI-generated adult**. Both source descriptions identify fictional adults; these are not consented photographs of real customers. The garments show mannequins. Original bytes were preserved, with local filenames changed. The full-body source is PNG, so its catalog path and setup instructions use `.png`.

## Sources and permissions

Public-facing attribution is in [image-credits.txt](../public/demo/image-credits.txt), linked from the application's footer at `/demo/image-credits.txt`. Keep this file with the images and update it if replacing them.

| Local file under `public/demo/` | Source / creator | Source's license or status |
| --- | --- | --- |
| `people/fullbody-01.png` | [This AI-generated woman does not exist](https://commons.wikimedia.org/wiki/File:This_AI-generated_woman_does_not_exist.png), Benlisquare / Stable Diffusion v1.5 | Source displays a public-domain algorithm notice but structured data also lists CC BY-SA 4.0 / GFDL; retain attribution and follow [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) for redistribution/adaptations |
| `people/portrait-01.jpg` | [This Person Does Not Exist example](https://commons.wikimedia.org/wiki/File:This_Person_Does_Not_Exist_example.jpg), StyleGAN2; uploader Lallint | Public-domain algorithm notice on Commons; the page notes jurisdiction differences for computer-generated works |
| `dresses/western-gown-01.jpg` | [Wedding dress, Moyen, circa 1880](https://www.metmuseum.org/art/collection/search/158247), The Metropolitan Museum of Art, object 158247 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/); museum API marks `isPublicDomain: true` |
| `dresses/south-asian-lehenga-01.jpg` | [Red velvet lehenga](https://commons.wikimedia.org/wiki/File:Close-up_of_a_red_velvet_lehenga_with_intricate_gold_embroidery,_featuring_a_choli_and_a_flowing_skirt.jpg), Iwaqarhashmi / Waqar Hashmi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); attribution and ShareAlike conditions apply |

Preserve the source credits, license links and change descriptions with redistributed images. For published adaptations, including AI outputs derived from the ShareAlike inputs, follow the source license terms; do not assume provider output terms remove input obligations. No endorsement is implied.

## Suitability and limits

- The full-body reference includes the head and shoes, but has synthetic hand/anatomy artifacts, a handbag and a busy background. It exercises the full-body workflow; it is not a clean benchmark for pose or anatomy fidelity.
- The portrait clearly shows a fictional adult face. It can exercise the portrait workflow but cannot establish real-person identity preservation.
- The Western reference shows a complete historical wedding gown on a mannequin. Its layered historical construction is not the original plan's simple modern gown benchmark.
- The lehenga photo shows the blouse, skirt and dupatta together. Shop-window reflections and the background can affect extraction. Its original JPEG has EXIF orientation; browser display was checked, but live provider orientation handling remains unverified.
- These images make the first four combinations available as inputs. They do not establish live model quality, pricing, or successful generation. The T01–T16 quality log remains **Not run**. Use approved studio images for formal client evaluation, including a simple modern Western gown.

If replacing a fictional person with a real adult, obtain permission covering the AI service and any intended online display. Update `sampleNote`, `alt`, filenames in `src/lib/catalog.ts`, the footer disclosure, and these credits to describe the replacement accurately. Keep private customer images out of `public/`.

## File integrity

All four files are below the 10 MiB input limit. Their original SHA-256 hashes allow a later reviewer to check that the downloaded files are unchanged:

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `people/fullbody-01.png` | 7,119,260 | `4e118a25ce23686e2fd36be8cfca7b4a050108327c7e7b6ffce6fac65cd05795` |
| `people/portrait-01.jpg` | 464,641 | `1f2584e6085eb38cccb3c73d787faecb3d106699fb99910aa719cefe1feada89` |
| `dresses/western-gown-01.jpg` | 934,476 | `fd437b716df39810fafeb9a6a14f4e00434ab72149575c168054ff4215965f0c` |
| `dresses/south-asian-lehenga-01.jpg` | 4,553,466 | `5974ff147ac44c5cd5c626d4343593e78ca52256dc453bd4bce568d4d1cd62b7` |

On macOS, check a file with `shasum -a 256 public/demo/people/fullbody-01.png`. The app independently checks each selected file's allowed path, size, extension and signature before a live submission.
