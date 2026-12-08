export {DTXAlgoMain} from './dtx-algo.ts';
export {
    validateAndCompute, type IDTXComputeInput, type TDTXComputeResult, type TInvalidRow,
} from './validation/validate-and-compute.ts';

export {dTXDataSchema, dTXDataSegmentSchema, dTXDataValueSchema} from './input/data.interfaces.zod.ts';
export {dTXRulesSchema, dTXRuleSegmentSchema, dTXRuleValuesSchema} from './input/rules.interfaces.zod.ts';
export {dTXTaxProofParamsSchema, tMethodSchema} from './compute/tax-proof/params.zod.ts';

export * from './std/dtx-enums.ts';
export type * from './std/std-types.ts';
export type * from './input/data.interfaces.ts';
export {toDtxDataIO, mapKeyRates} from './input/data.interfaces.ts';
export type * from './input/rules.interfaces.ts';
export type * from './rule-matching/interface.ts';
export type * from './compute/deferred-tax/interface.ts';
export type * from './compute/tax-computation/interface.ts';
export type * from './compute/tax-proof/interface.ts';
export {ETaxProofRate as TaxProofRate} from './compute/tax-proof/interface.ts';
