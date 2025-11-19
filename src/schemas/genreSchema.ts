import { z } from "zod";

export const genreSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export type GenreForm = z.infer<typeof genreSchema>;