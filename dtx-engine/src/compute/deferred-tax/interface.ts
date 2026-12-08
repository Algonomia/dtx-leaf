import type { TFinNumber } from '../../std/std-types.ts';
import type { TDTXData } from '../../input/data.interfaces.ts';
import type { TGroupSegments } from '@algonomia/ts-shared';
import type {EBasket, EDTXSign, EDTXStep, EExpiration, ENature, ETaxRateMultiplication, ETypeOfDifference} from '../../std/dtx-enums.ts';

export interface IDTXDeferredTaxReportSegment {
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
}

export interface IDTXDeferredTaxReportValue {
    prior_year_income_core: TFinNumber;
    prior_year_income_non_core: TFinNumber;
    final_values_core: TFinNumber;
    final_values_non_core: TFinNumber;
    opening: TFinNumber;
    perimeter_entry: TFinNumber;
    change_in_consolidation_method: TFinNumber;
    change_in_accounting_policy: TFinNumber;
    dividends_paid: TFinNumber;
    true_up_pnl_core: TFinNumber;
    true_up_pnl_non_core: TFinNumber;
    income_input_core: TFinNumber;
    income_input_non_core: TFinNumber;
    change_in_tax_rate_pnl_only_for_tax: TFinNumber;
    opening_correction_pnl: TFinNumber;
    oci: TFinNumber;
    change_in_tax_rate_oci_only_for_tax: TFinNumber;
    in_year_change_in_scope: TFinNumber;
    reclass_and_other: TFinNumber;
    perimeter_exit: TFinNumber;
    cta: TFinNumber;
    closing: TFinNumber;
}

export type TDTXDeferredTaxReportLine = IDTXDeferredTaxReportSegment & IDTXDeferredTaxReportValue;
export interface IDeferredReportIO {
    origin: TDTXData[];
    value: TDTXDeferredTaxReportLine;
}
