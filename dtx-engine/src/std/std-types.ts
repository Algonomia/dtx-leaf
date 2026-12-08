import type { TNumber } from '@algonomia/ts-shared';

export type TBetween0and1 = number;
export type TFinNumber = TNumber;
// a tax rate from a data line or a rule: null or undefined when neither defines it
export type TRate = TBetween0and1 | null | undefined;
