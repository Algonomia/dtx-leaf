import type { TDTXData } from '../../src/input/data.interfaces.ts';
import {
	EAlternate,
	EBasket,
	EDTXSign,
	EDTXStep,
	EExpiration,
	ENature,
	ETaxRateMultiplication,
	ETypeOfDifference
} from '../../src/std/dtx-enums.ts';
import type { TDTXRules } from '../../src/input/rules.interfaces.ts';

export class DtxMock1 {
    static dtxLine1: TDTXData = {
		id: '1',
		dtx_entity_segmentation: [{level: 1, value: 'level-1'}, {level: 2, value: 'entity-1-2'}, {level: 3, value: 'entity-1-3'}],
		dtx_level_1: 'a_1',
		dtx_level_2: 'a_2',
		dtx_level_3: 'a_3',
		dtx_level_4: 'a_4',
		dtx_level_5: 'a_5',
		dtx_alternate_1: EAlternate.NET_EQUITY_UNDER_GROUP_GAAP,
		dtx_alternate_2: EAlternate.NET_EQUITY_UNDER_LOCAL_GAAP,
		dtx_free_account_segmentation: [{level: 1, value: 'seg-1-1'}, {level: 1, value: 'seg-1-2'}],
		dtx_type_of_difference: ETypeOfDifference.PERMANENT_DIFFERENCES,
		dtx_primary_account: 't1',
		dtx_sub_account: 't1',
		dtx_nature: ENature.Tax,
		dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
		dtx_sign: EDTXSign.Negative,
		dtx_expiration: EExpiration.EXPIRING_0,
		dtx_basket: EBasket.STANDARD,
		dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE,
		dtx_prior_year_income_core_base: 1002,
		dtx_prior_year_income_non_core_base: 1003,
		dtx_final_values_core_base: 1004,
		dtx_final_values_non_core_base: 1005,
		dtx_opening_base: 1006,
		dtx_perimeter_entry_base: 1007,
		dtx_change_in_consolidation_method_base: 1008,
		dtx_change_in_accounting_policy_base: 1009,
		dtx_dividends_paid_base: 1010,
		dtx_income_core_base: 1011,
		dtx_income_non_core_base: 1012,
		dtx_oci_base: 1013,
		dtx_in_year_change_in_scope_base: 1014,
		dtx_reclass_and_other_base: 1015,
		dtx_perimeter_exit_base: 1016,
		dtx_cta_base: 1017,
		dtx_closing_base: 1018,
		dtx_opening_tax_rate: null,
		dtx_annual_tax_rate: null,
		dtx_closing_tax_rate: null,
		dtx_opening_tax: 101,
		dtx_perimeter_entry_tax: 102,
		dtx_change_in_consolidation_method_tax: 103,
		dtx_change_in_accounting_policy_tax: 104,
		dtx_dividends_paid_tax: 105,
		dtx_true_up_pnl_core_tax: 106,
		dtx_true_up_pnl_non_core_tax: 107,
		dtx_income_core_tax: 108,
		dtx_income_non_core_tax: 109,
		dtx_change_in_tax_rate_pnl_tax: 110,
		dtx_oci_tax: 111,
		dtx_change_in_tax_rate_oci_tax: 112,
		dtx_in_year_change_in_scope_tax: 113,
		dtx_reclass_and_other_tax: 114,
		dtx_perimeter_exit_tax: 115,
		dtx_cta_tax: 116,
		dtx_closing_tax: 117
    }

	static dtxLine2: TDTXData = {
		id: '2',
		dtx_entity_segmentation: [{level: 1, value: 'level-1'}, {level: 2, value: 'entity-2-2'}, {level: 3, value: 'entity-2-3'}],
		dtx_level_1: 'a_1',
		dtx_level_2: 'a_2',
		dtx_level_3: 'b_3',
		dtx_level_4: 'b_4',
		dtx_level_5: 'b_5',
		dtx_alternate_1: EAlternate.NET_EQUITY_UNDER_LOCAL_GAAP,
		dtx_alternate_2: EAlternate.NET_EQUITY_UNDER_GROUP_GAAP,
		dtx_free_account_segmentation: [{level: 1, value: 'seg-1-1'}, {level: 2, value: 'seg-2-2'}],
		dtx_type_of_difference: ETypeOfDifference.PERMANENT_DIFFERENCES,
		dtx_primary_account: 't2',
		dtx_sub_account: 'ttt',
		dtx_nature: ENature.Base,
		dtx_step: EDTXStep.LOCAL_TO_TAX_OTHER_RATE,
		dtx_sign: EDTXSign.Positive,
		dtx_expiration: EExpiration.EXPIRING_0,
		dtx_basket: EBasket.OTHER_RATE,
		dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
		dtx_prior_year_income_core_base: 2002,
		dtx_prior_year_income_non_core_base: 2003,
		dtx_final_values_core_base: 2004,
		dtx_final_values_non_core_base: 2005,
		dtx_opening_base: 2006,
		dtx_perimeter_entry_base: 2007,
		dtx_change_in_consolidation_method_base: 2008,
		dtx_change_in_accounting_policy_base: 2009,
		dtx_dividends_paid_base: 2010,
		dtx_income_core_base: 2011,
		dtx_income_non_core_base: 2012,
		dtx_oci_base: 2013,
		dtx_in_year_change_in_scope_base: 2014,
		dtx_reclass_and_other_base: 2015,
		dtx_perimeter_exit_base: 2016,
		dtx_cta_base: 2017,
		dtx_closing_base: 2018,
		dtx_opening_tax_rate: 0.1,
		dtx_annual_tax_rate: 0.2,
		dtx_closing_tax_rate: 0.3,
		dtx_opening_tax: 201,
		dtx_perimeter_entry_tax: 202,
		dtx_change_in_consolidation_method_tax: 203,
		dtx_change_in_accounting_policy_tax: 204,
		dtx_dividends_paid_tax: 205,
		dtx_true_up_pnl_core_tax: 206,
		dtx_true_up_pnl_non_core_tax: 207,
		dtx_income_core_tax: 208,
		dtx_income_non_core_tax: 209,
		dtx_change_in_tax_rate_pnl_tax: 210,
		dtx_oci_tax: 211,
		dtx_change_in_tax_rate_oci_tax: 212,
		dtx_in_year_change_in_scope_tax: 213,
		dtx_reclass_and_other_tax: 214,
		dtx_perimeter_exit_tax: 215,
		dtx_cta_tax: 216,
		dtx_closing_tax: 217
	}

    static rules1: TDTXRules = {
        dtx_rule_segmentation: [{level: 1, value: 'level-1'}],
        dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
        dtx_basket: EBasket.STANDARD,
        dtx_consolidation_tax_rate: 0.71,
        dtx_opening_rate: null,
        dtx_current_year_rate: null,
        dtx_closing_rate: null,
    }

    static rules2: TDTXRules = {
        dtx_rule_segmentation: [{level: 1, value: 'level-1'}, {level: 3, value: 'entity-1-3'}],
        dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE,
        dtx_basket: EBasket.STANDARD,
        dtx_consolidation_tax_rate: null,
        dtx_opening_rate: 0.51,
        dtx_current_year_rate: 0.52,
        dtx_closing_rate: 0.53
    }

    static rules3: TDTXRules = {
        dtx_rule_segmentation: [{level: 2, value: 'entity-1-2'}, {level: 3, value: 'entity-1-3'}],
        dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
        dtx_basket: EBasket.STANDARD,
        dtx_consolidation_tax_rate: 0.7,
        dtx_opening_rate: 0.54,
        dtx_current_year_rate: 0.55,
        dtx_closing_rate: 0.56
    }

    static rules4: TDTXRules = {
        dtx_rule_segmentation: [{level: 2, value: 'entity-2-2'}],
        dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
        dtx_basket: EBasket.STANDARD,
        dtx_consolidation_tax_rate: null,
        dtx_opening_rate: 0.54,
        dtx_current_year_rate: 0.55,
        dtx_closing_rate: 0.56
    }

    static get data() {
        return [this.dtxLine1, this.dtxLine2];
    }

    static get rules() {
        return [this.rules1, this.rules2, this.rules3, this.rules4];
    }
}

