import { z } from "zod";

export const sceneSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  description: z.string().optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90, 'Invalid latitude'),
  longitude: z.coerce.number().min(-180).max(180, 'Invalid longitude'),
  showId: z.uuid('Invalid show ID'),
  difficultyId: z.uuid('Invalid difficulty ID'),
  cityId: z.uuid('Invalid city ID').optional().nullable(),
  prefectureId: z.uuid('Invalid prefecture ID').optional().nullable(),
  regionId: z.uuid('Invalid region ID').optional().nullable(),
});

export type SceneForm = z.infer<typeof sceneSchema>;
