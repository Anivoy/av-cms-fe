import { z } from "zod";

export const regionSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export type RegionForm = z.infer<typeof regionSchema>;