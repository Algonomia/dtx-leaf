import type {EBasket} from '../../std/dtx-enums.ts';
import type { TBetween0and1,TFinNumber } from '../../std/std-types.ts';
import type { TDTXData } from '../../input/data.interfaces.ts';
import type { TGroupSegments } from '@algonomia/ts-shared';

export interface IDTXTaxComputationSegmentation {
    matched_entity_segmentation: TGroupSegments;
    matched_data_segmentation: TGroupSegments;
    dtx_level_1: string;
    computed_cit_rate_basket: EBasket;
}
export interface IDTXTaxComputationValue {
    computed_cit_rate_current_year?: TBetween0and1 | null;
    computed_cit_rate_opening?: TBetween0and1 | null;
    computed_net_taxable_income_prior_year_income_core: TFinNumber;
    computed_net_taxable_income_prior_year_income_non_core: TFinNumber;
    computed_net_taxable_income_final_values_core: TFinNumber;
    computed_net_taxable_income_final_values_non_core: TFinNumber;
    computed_net_taxable_income_core: TFinNumber;
    computed_net_taxable_income_non_core: TFinNumber;
    computed_current_cit_prior_year_income_core: TFinNumber;
    computed_current_cit_prior_year_income_non_core: TFinNumber;
    computed_current_cit_final_values_core: TFinNumber;
    computed_current_cit_final_values_non_core: TFinNumber;
    computed_current_cit_income_core: TFinNumber;
    computed_current_cit_income_non_core: TFinNumber;
}
export interface IDTXTaxComputationCheck {
    computed_check: boolean;
}

export type TDTXTaxComputationLine = IDTXTaxComputationSegmentation & IDTXTaxComputationValue & IDTXTaxComputationCheck;
export interface ITaxComputationIO {
    origin: TDTXData[];
    value: TDTXTaxComputationLine;
}
