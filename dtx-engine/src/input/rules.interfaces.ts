import type { TGroupSegments } from '@algonomia/ts-shared';
import type { TBetween0and1 } from '../std/std-types.ts';
import type { IDTXDataUniqueId } from './data.interfaces.ts';
import type {EBasket, EDTXSign, ETaxRateMultiplication} from '../std/dtx-enums.ts';

// a type, not an interface: ts-shared's RuleMatcher needs types assignable to Record<string, unknown>
// oxlint-disable-next-line typescript/consistent-type-definitions
export type TDTXRuleSegment = {
    dtx_rule_segmentation: TGroupSegments;
    dtx_tax_rate_multiplication: ETaxRateMultiplication;
    dtx_basket: EBasket;
    dtx_sign?: EDTXSign;
};

// a type, not an interface: ts-shared's RuleMatcher needs types assignable to Record<string, unknown>
// oxlint-disable-next-line typescript/consistent-type-definitions
export type TDTXRuleValues = {
    dtx_consolidation_tax_rate?: TBetween0and1 | null;
    dtx_opening_rate?: TBetween0and1 | null;
    dtx_current_year_rate?: TBetween0and1 | null;
    dtx_closing_rate?: TBetween0and1 | null;
    dtx_deferred_tax_recognized_in_local_gaap?: boolean | null;
};

export type TDTXRules = TDTXRuleSegment & TDTXRuleValues;
export type TDTXRuleMatch = IDTXDataUniqueId & TDTXRuleValues;
