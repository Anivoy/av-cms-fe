import { z } from "zod";

export const difficultySchema = z.object({
  name: z.string().min(1, "Name is required"),
  multiplier: z.number().min(0, "Multiplier must be at least 0"),
  description: z.string().optional(),
  colorCode: z.string().optional(),
});

export type DifficultyForm = z.infer<typeof difficultySchema>;