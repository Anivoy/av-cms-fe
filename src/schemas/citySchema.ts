import { z } from "zod";

export const citySchema = z.object({
  name: z.string().min(1, "Name is required"),
  prefectureId: z.uuid("Invalid prefecture ID")
});

export type CityForm = z.infer<typeof citySchema>;