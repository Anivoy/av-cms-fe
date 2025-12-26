import { z } from "zod";

export const prefectureSchema = z.object({
  name: z.string().min(1, "Name is required"),
  regionId: z.uuid("Invalid region ID")
});

export type PrefectureForm = z.infer<typeof prefectureSchema>;