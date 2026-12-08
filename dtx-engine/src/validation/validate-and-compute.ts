import type {z} from 'zod';
import {DTXAlgoMain} from '../dtx-algo.ts';
import {dTXDataSchema} from '../input/data.interfaces.zod.ts';
import {dTXRulesSchema} from '../input/rules.interfaces.zod.ts';
import {dTXTaxProofParamsSchema} from '../compute/tax-proof/params.zod.ts';
import type {TDTXData} from '../input/data.interfaces.ts';
import type {TDTXRules} from '../input/rules.interfaces.ts';
import type {TDTXTaxProofParams} from '../compute/tax-proof/interface.ts';

export interface IDTXComputeInput {
    dtx_data: unknown[];
    dtx_rule: unknown[];
    dtx_tax_proof_params: TDTXTaxProofParams;
}

// a rejected input row, with the reasons it was rejected
export type TInvalidRow = Record<string, unknown> & {errors: z.core.$ZodIssue[]};

export type TDTXComputeResult = ReturnType<DTXAlgoMain['compute']> & {invalid_data: TInvalidRow[]};

// Validates every data and rule row, computes on the valid ones and reports the others in invalid_data.
// The tax proof parameters are checked and reported, but used as given.
export function validateAndCompute(input: IDTXComputeInput): TDTXComputeResult {
    const {valid: data, invalid: invalidData} = _validateRows<TDTXData>(input.dtx_data, dTXDataSchema);
    const {valid: rules, invalid: invalidRules} = _validateRows<TDTXRules>(input.dtx_rule, dTXRulesSchema);
    const invalidParams = _validateParams(input.dtx_tax_proof_params);

    const result = new DTXAlgoMain().compute(data, rules, input.dtx_tax_proof_params);
    return {...result, invalid_data: [...invalidData, ...invalidRules, ...invalidParams]};
}

function _validateRows<T>(rows: unknown[], schema: z.ZodType<T, unknown>): {valid: T[], invalid: TInvalidRow[]} {
    const valid: T[] = [];
    const invalid: TInvalidRow[] = [];
    rows.forEach(row => {
        const parsed = schema.safeParse(row);
        if (parsed.success) {
            valid.push(parsed.data);
        } else {
            invalid.push({..._spreadable(row), errors: parsed.error.issues});
        }
    });
    return {valid, invalid};
}

function _validateParams(params: TDTXTaxProofParams): TInvalidRow[] {
    const parsed = dTXTaxProofParamsSchema.safeParse(params);
    return parsed.success ? [] : [{..._spreadable(params), errors: parsed.error.issues}];
}

// what spreading the value into an object literal copies
function _spreadable(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? {...value} : {};
}
