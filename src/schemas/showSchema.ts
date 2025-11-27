import { z } from "zod";

export const showSchema = z.object({
  title: z.string().min(1, "Title is required"),
  alternativeTitle: z.string().optional(),
  synopsis: z.string().optional(),
  type: z.enum(["Series", "Movie"]).optional(),
  genreIds: z.array(z.string()).optional(),
  difficultyId: z.uuid("Invalid difficulty ID").optional(),
  seasonId: z.uuid("Invalid season ID").optional(),
  cover: z.union([
    z.instanceof(File),
    z.string(),
    z.null(),
  ]).optional(),
});

export type ShowForm = z.infer<typeof showSchema>;
