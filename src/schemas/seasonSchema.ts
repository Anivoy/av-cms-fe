import { z } from "zod";

export const seasonSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long').optional(),
  year: z
    .number()
    .refine((v) => !isNaN(v), { message: "Year is required" })
    .int()
    .min(1900, 'Year must be reasonable')
    .max(2100, 'Year must be reasonable'),
  quarter: z.enum(['Winter', 'Spring', 'Summer', 'Fall']),
});

export type SeasonForm = z.infer<typeof seasonSchema>;