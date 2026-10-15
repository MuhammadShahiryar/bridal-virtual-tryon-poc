import 'server-only';
import type { PredictionRunParams } from 'fashn/resources/predictions';
import { getFashnClient } from './fashn-client';
import { portraitPrompt } from './prompts';
import { loadDemoImage } from '@/lib/assets/load-demo-image';
import { trustedProviderUrl } from '@/lib/security/provider-url';
import { AppError } from '@/lib/errors';
import { predictionIdSchema, type GenerateInput, type JobState, type TryOnProvider } from '@/types/tryon';

type TryOnMaxRequest = Omit<PredictionRunParams.TryOnMaxRequest, 'inputs'> & {
  inputs: Omit<PredictionRunParams.TryOnMaxRequest.Inputs, 'generation_mode'> & { generation_mode: 'fast' };
};
type PortraitRequest = Omit<PredictionRunParams.ProductToModelRequest, 'inputs'> & {
  inputs: Omit<PredictionRunParams.ProductToModelRequest.Inputs, 'model_image'> & { face_reference: string; face_reference_mode: 'match_reference' };
};
export function buildPrediction(input: GenerateInput, personImage: string, productImage: string): TryOnMaxRequest | PortraitRequest {
  const defaults = { product_image: productImage, generation_mode: 'fast', resolution: '1k', num_images: 1, output_format: 'png' } as const;
  return input.person.photoType === 'full-body'
    ? { model_name: 'tryon-max', inputs: { ...defaults, model_image: personImage } }
    : { model_name: 'product-to-model', inputs: { ...defaults, face_reference: personImage, face_reference_mode: 'match_reference', aspect_ratio: '3:4', prompt: portraitPrompt(input.dress.category) } };
}
export function mapPrediction(response: { status: string; output?: unknown; error?: unknown }): JobState {
  if (response.error || ['failed', 'canceled', 'time_out'].includes(response.status)) return { status: response.status === 'canceled' ? 'canceled' : response.status === 'time_out' ? 'time_out' : 'failed', imageUrl: null, error: 'Unable to produce this look. The images may be unsuitable or blocked by moderation. Ask the operator to review the source photographs.' };
  if (['starting', 'in_queue', 'processing'].includes(response.status)) return { status: response.status as 'starting' | 'in_queue' | 'processing', imageUrl: null, error: null };
  if (response.status === 'completed') {
    const output = Array.isArray(response.output) ? response.output[0] : undefined;
    return { status: 'completed', imageUrl: trustedProviderUrl(output), error: null };
  }
  return { status: 'failed', imageUrl: null, error: 'The AI service returned an unsupported state. Contact the demo operator.' };
}
export const fashnProvider: TryOnProvider = {
  async submit(input) {
    const client = getFashnClient();
    const [personImage, dressImage] = await Promise.all([loadDemoImage(input.person), loadDemoImage(input.dress)]);
    // fashn 0.15.0 omits tryon-max 'fast' and product-to-model face_reference fields
    // from its types, while current official endpoint docs explicitly support them.
    // Extend only those fields above. Keep the low-cost specified payload;
    // isolate that compatibility assertion here rather than defaulting to balanced.
    // https://docs.fashn.ai/api-reference/tryon-max#input-parameters
    const response = await client.predictions.run(buildPrediction(input, personImage, dressImage) as PredictionRunParams);
    if (response.error || !predictionIdSchema.safeParse(response.id).success) throw new AppError('UPSTREAM_ERROR', 'The AI service did not accept the request. Check with the operator before submitting again.', 502);
    return { predictionId: response.id, mode: input.mode };
  },
  async status(id) {
    const response = await getFashnClient().predictions.status(id);
    if (response.id !== id) throw new AppError('UPSTREAM_ERROR', 'The AI service returned a different prediction. Check the existing job again later.', 502);
    return mapPrediction(response);
  },
};
