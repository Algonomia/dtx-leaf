import { z } from "zod";

export const tMethodSchema = z.enum(['net equity', 'before tax']);

export const dTXTaxProofParamsSchema = z.object({
  group_reference_rate_as_group: z.boolean().optional(),
  group_reference_rate_as_local: z.boolean().optional(),
  method: tMethodSchema.optional(),
  flat_result: z.boolean().optional()
});
