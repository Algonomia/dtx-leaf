import type { TGroupSegments } from '@algonomia/ts-shared';
import {
    type EBasket,
    EDTXPeriod,
    type EDTXSign,
    type EDTXStep,
    type EExpiration,
    type ENature,
    type ETaxRateMultiplication,
    type ETypeOfDifference
} from '../std/dtx-enums.ts';
import type { TBetween0and1,TFinNumber } from '../std/std-types.ts';

export interface IDTXDataUniqueId {
    id?: unknown;
    additional_data?: unknown;
}

export interface IDTXDataSegment {
    dtx_entity_segmentation: TGroupSegments;
    dtx_level_1: string;
    dtx_level_2: string;
    dtx_level_3: string;
    dtx_level_4: string;
    dtx_level_5: string;
    dtx_alternate_1: string;
    dtx_alternate_2: string;
    dtx_free_account_segmentation: TGroupSegments;
    dtx_type_of_difference: ETypeOfDifference;
    dtx_primary_account: string;
    dtx_sub_account: string;
    dtx_nature: ENature;
    dtx_step: EDTXStep;
    dtx_sign: EDTXSign;
    dtx_expiration: EExpiration;
    dtx_basket: EBasket;
    dtx_tax_rate_multiplication: ETaxRateMultiplication;
    local_currency?: number;
}

export interface IDTXDataValue {
    dtx_prior_year_income_core_base?: TFinNumber;
    dtx_prior_year_income_non_core_base?: TFinNumber;
    dtx_final_values_core_base?: TFinNumber;
    dtx_final_values_non_core_base?: TFinNumber;
    dtx_opening_base?: TFinNumber;
    dtx_perimeter_entry_base?: TFinNumber;
    dtx_change_in_consolidation_method_base?: TFinNumber;
    dtx_change_in_accounting_policy_base?: TFinNumber;
    dtx_dividends_paid_base?: TFinNumber;
    dtx_income_core_base?: TFinNumber;
    dtx_income_non_core_base?: TFinNumber;
    dtx_opening_correction_pnl_base?: TFinNumber;
    dtx_oci_base?: TFinNumber;
    dtx_in_year_change_in_scope_base?: TFinNumber;
    dtx_reclass_and_other_base?: TFinNumber;
    dtx_perimeter_exit_base?: TFinNumber;
    dtx_cta_base?: TFinNumber;
    dtx_closing_base?: TFinNumber;
    dtx_opening_tax_rate?: TBetween0and1 | null;
    dtx_annual_tax_rate?: TBetween0and1 | null;
    dtx_closing_tax_rate?: TBetween0and1 | null;
    dtx_opening_tax?: TFinNumber;
    dtx_perimeter_entry_tax?: TFinNumber;
    dtx_change_in_consolidation_method_tax?: TFinNumber;
    dtx_change_in_accounting_policy_tax?: TFinNumber;
    dtx_dividends_paid_tax?: TFinNumber;
    dtx_true_up_pnl_core_tax?: TFinNumber;
    dtx_true_up_pnl_non_core_tax?: TFinNumber;
    dtx_income_core_tax?: TFinNumber;
    dtx_income_non_core_tax?: TFinNumber;
    dtx_change_in_tax_rate_pnl_tax?: TFinNumber;
    dtx_opening_correction_pnl_tax?: TFinNumber;
    dtx_oci_tax?: TFinNumber;
    dtx_change_in_tax_rate_oci_tax?: TFinNumber;
    dtx_in_year_change_in_scope_tax?: TFinNumber;
    dtx_reclass_and_other_tax?: TFinNumber;
    dtx_perimeter_exit_tax?: TFinNumber;
    dtx_cta_tax?: TFinNumber;
    dtx_closing_tax?: TFinNumber;
}

export type TDTXData = IDTXDataUniqueId & IDTXDataSegment & IDTXDataValue;

// the keys of the amounts (bases and taxes) of a data line, the tax rates excluded
export type TDTXAmountKey = {
    [K in keyof IDTXDataValue]-?: IDTXDataValue[K] extends TFinNumber ? K : never
}[keyof IDTXDataValue];
export interface IDTXDataIO {
    origin: TDTXData[];
    value: TDTXData;
}

export function toDtxDataIO(dtxData: TDTXData): IDTXDataIO {
    return {origin: [dtxData], value: dtxData};
}

export const mapKeyRates = new Map<TDTXAmountKey, EDTXPeriod>([
    ['dtx_final_values_core_base', EDTXPeriod.OPENING],
    ['dtx_opening_base', EDTXPeriod.OPENING],
    ['dtx_perimeter_entry_base', EDTXPeriod.OPENING],
    ['dtx_change_in_consolidation_method_base', EDTXPeriod.OPENING],
    ['dtx_prior_year_income_core_base', EDTXPeriod.OPENING],
    ['dtx_final_values_non_core_base', EDTXPeriod.OPENING],
    ['dtx_prior_year_income_non_core_base', EDTXPeriod.OPENING],
    ['dtx_change_in_accounting_policy_base', EDTXPeriod.CURRENT],
    ['dtx_dividends_paid_base', EDTXPeriod.CURRENT],
    ['dtx_income_core_base', EDTXPeriod.CURRENT],
    ['dtx_in_year_change_in_scope_base', EDTXPeriod.CURRENT],
    ['dtx_oci_base', EDTXPeriod.CURRENT],
    ['dtx_reclass_and_other_base', EDTXPeriod.CURRENT],
    ['dtx_cta_base', EDTXPeriod.CURRENT],
    ['dtx_income_non_core_base', EDTXPeriod.CURRENT],
    ['dtx_perimeter_exit_base', EDTXPeriod.CLOSING],
    ['dtx_closing_base', EDTXPeriod.CLOSING]
]);
