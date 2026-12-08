import { z } from "zod";

import { ZGroupSegments } from '@algonomia/ts-shared';
import { between0and1Schema } from '../std/std-types.zod.ts';
import {basketSchema, taxRateMultiplicationSchema} from '../std/dtx-enums.zod.ts';

export const dTXRuleSegmentSchema = z.object({
  dtx_rule_segmentation: ZGroupSegments,
  dtx_tax_rate_multiplication: z.string().toLowerCase().trim().transform(str => str.replace(/\s+/g, ' ')).pipe(taxRateMultiplicationSchema),
  dtx_basket: z.string().toLowerCase().trim().transform(str => str.replace(/\s+/g, ' ')).pipe(basketSchema),
});

export const dTXRuleValuesSchema = z.object({
  dtx_consolidation_tax_rate: between0and1Schema.optional().nullable(),
  dtx_opening_rate: between0and1Schema.optional().nullable(),
  dtx_current_year_rate: between0and1Schema.optional().nullable(),
  dtx_closing_rate: between0and1Schema.optional().nullable(),
  dtx_deferred_tax_recognized_in_local_gaap: z.preprocess(
    (val) => (typeof val === 'number' ? val !== 0 : val),
    z.boolean()
  ).optional().nullable()
});

export const dTXRulesSchema = dTXRuleSegmentSchema.and(dTXRuleValuesSchema);
