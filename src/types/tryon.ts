import { z } from 'zod';

export type PhotoType = 'full-body' | 'portrait';
export type DressCategory = 'western' | 'south-asian';
export type PreviewMode = 'virtual-try-on' | 'bridal-look-preview';
export type PersonItem = { id: string; displayName: string; photoType: PhotoType; imagePath: string; alt: string; sampleNote?: string };
export type DressItem = { id: string; displayName: string; category: DressCategory; structure: 'one-piece' | 'multi-piece'; imagePath: string; alt: string; notes?: string };
export type CatalogItem = PersonItem | DressItem;
export type AssetReadiness = Record<string, { available: boolean; message?: string }>;
export const submitSchema = z.object({ personId: z.string().min(1).max(64), dressId: z.string().min(1).max(64) }).strict();
export const predictionIdSchema = z.string().min(1).max(128).regex(/^[A-Za-z0-9_-]+$/);
export const modeSchema = z.enum(['virtual-try-on', 'bridal-look-preview']);
export const submitResponseSchema = z.object({ predictionId: predictionIdSchema, mode: modeSchema, status: z.literal('starting'), isMock: z.boolean() });
export type SubmitResponse = z.infer<typeof submitResponseSchema>;
export const jobStateSchema = z.discriminatedUnion('status', [
  z.object({ status: z.enum(['starting', 'in_queue', 'processing']), imageUrl: z.null(), error: z.null() }),
  z.object({ status: z.literal('completed'), imageUrl: z.string().min(1), error: z.null() }),
  z.object({ status: z.enum(['failed', 'canceled', 'time_out']), imageUrl: z.null(), error: z.string() }),
]);
export type JobState = z.infer<typeof jobStateSchema>;
export const statusResponseSchema = z.intersection(jobStateSchema, z.object({ predictionId: predictionIdSchema, isMock: z.boolean() }));
export type StatusResponse = z.infer<typeof statusResponseSchema>;
export type GenerateInput = { person: PersonItem; dress: DressItem; mode: PreviewMode };
export interface TryOnProvider {
  submit(input: GenerateInput): Promise<{ predictionId: string; mode: PreviewMode }>;
  status(id: string): Promise<JobState>;
}
