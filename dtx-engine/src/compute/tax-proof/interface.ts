import type { TGroupSegments } from '@algonomia/ts-shared';
import type { TFinNumber, TRate } from '../../std/std-types.ts';
import type { TDTXData } from '../../input/data.interfaces.ts';
import type {EDTXContributionLevel, EDTXCoreNonCore} from '../../std/dtx-enums.ts';

export enum ETaxProofRate {GROUP = 'group' , LOCAL = 'local'}

export interface IDTXTaxProofRateParams {
    group_reference_rate_as_group?: boolean;
    group_reference_rate_as_local?: boolean;
}

export type TMethod = 'net equity' | 'before tax';

export interface IDTXMethodParams {
    method?: TMethod;
}

export type TDTXTaxProofParams = IDTXTaxProofRateParams & IDTXMethodParams & {
    flat_result?: boolean;
}

export interface IDTXTaxBaseSegment {
    entity_segmentation: TGroupSegments;
    contribution_level: EDTXContributionLevel;
    core_non_core: EDTXCoreNonCore;
}

export interface ITaxProofRate {
    local_tax_rate: TRate;
    group_tax_rate: TRate;
    reference_tax_rate: TRate;
}

export interface ITaxProofPBTImpact {
    net_profit_after_tax: TFinNumber;
    current_tax_items_under_selected_gaap: TFinNumber;
    deferred_taxes_under_selected_gaap: TFinNumber;
    profit_before_tax: TFinNumber;
}

export interface ITaxProofTaxation {
    theoretical_tax: TFinNumber;
    impact_of_difference_between_group_and_local_tax_rate: TFinNumber;
}

export interface ITaxProofIncomeTax {
    current_tax_items_from_tax_package: TFinNumber;
    deferred_taxes_from_tax_package: TFinNumber;
}

export interface ITaxProofDeltaInTax {
    current_tax_items: TFinNumber;
    deferred_tax_items: TFinNumber;
}

export interface ITaxProofElements {
    permanent_differences: {
        total: TFinNumber;
        other_temporary_differences: {
            total: TFinNumber;
            rebates_clawback_spending_review: TFinNumber;
        }
        reclassification_accounting_or_tax: {
            total: TFinNumber;
            r_and_d_tax_credit: TFinNumber;
            provision_on_r_and_d_tax_credit: TFinNumber;
            other_reclassification: TFinNumber;
        },
        intangible_and_tangible_assets: {
            total: TFinNumber;
            non_deductible_goodwill_amortization: TFinNumber;
            other_intangible_and_tangible_assets: TFinNumber;
        },
        employees: {
            total: TFinNumber;
            lti_share_based_payment_ifrs_2: TFinNumber;
            cars_expenses: TFinNumber;
            meals_and_entertainment: TFinNumber;
        },
        non_deductible_taxes: {
            total: TFinNumber;
            pharmaceutical_taxes: TFinNumber;
            other_taxes: TFinNumber;
        },
        other_permanent_differences: {
            total: TFinNumber;
            tax_incentives: TFinNumber;
            sponsorship_expenses: TFinNumber;
            taxable_result_at_reduced_rate: TFinNumber;
            fines_and_penalties: TFinNumber;
            other_permanent_differences: TFinNumber;
            non_deductible_tax_reserves: TFinNumber;
            permanent_establishment_branch_result: TFinNumber;
            conso_entries_only: TFinNumber;
        },
        permanent_financial_items: {
            total: TFinNumber;
            dividends_received: TFinNumber;
            taxable_portion_of_dividends: TFinNumber;
            non_deductible_financial_interests_perm: TFinNumber;
            impairment_of_shares: TFinNumber;
            gain_or_loss_on_shares_disposal: TFinNumber;
            non_taxable_capital_gains_on_participation_shares: TFinNumber;
            flow_through_entity_transfer_to_parent: TFinNumber;
            other_financial_items: TFinNumber;
        },
        dividendes: {
            total: TFinNumber;
        }
        fines_and_penalties: {
            total: TFinNumber;
        },
        realized_gains_or_losses_on_equity_investment: {
            total: TFinNumber;
        },
        financial_expenses: {
            total: TFinNumber;
        },
        flow_through_entity_transfer_to_parents: {
            total: TFinNumber;
        },
        parent_pick_up_of_revenue_in_flow_through_entity: {
            total: TFinNumber;
        },
        tax_credits: {
            total: TFinNumber;
        },
        cvae_france_only: {
            total: TFinNumber;
        },
        impairment_charge_reversal_for_which_no_tax_relief_is_available: {
            total: TFinNumber;
        },
        income_taxed_at_reduced_rate: {
            total: TFinNumber;
        },
        dividend_received: {
            total: TFinNumber;
            dividend_received: TFinNumber;
            dividend_received_taxable_portion: TFinNumber;
        },
        equity_investments_and_securities: {
            total: TFinNumber;
            elimination_of_equity_investments: TFinNumber;
            own_shares_taxable_gain_or_loss: TFinNumber;
            other_capital_gains_and_losses_on_securities: TFinNumber;
            other_capital_gains_and_losses_on_equity_investments: TFinNumber;
            impairment_on_securities: TFinNumber;
            elimination_of_securities_impairment: TFinNumber;
        },
        non_deductible_expenses_and_non_taxable_income: {
            total: TFinNumber;
            entertainment_expenses: TFinNumber;
            charitable_contributions: TFinNumber;
            other_non_deductible_expenses: TFinNumber;
            other_non_taxable_income: TFinNumber;
            provision_for_tax_risk_not_income_taxes: TFinNumber;
            penalties: TFinNumber;
            meals_and_entertainment: TFinNumber;
            interest_income: TFinNumber;
        },
        goodwill: {
            total: TFinNumber;
            goodwill_ppa: TFinNumber;
            goodwill_other_adjustments: TFinNumber;
        },
        perm_flow_through_entity_transfer_to_parent: {
            total: TFinNumber;
            perm_flow_through_entity_transfer_to_parent: TFinNumber;
        },
        perm_parent_pick_up_of_revenue_in_flow_through_entity: {
            total: TFinNumber;
            perm_parent_pick_up_of_revenue_in_flow_through_entity: TFinNumber;
        },
        other_non_deductible_expenses_non_taxable_income: {
            total: TFinNumber;
            own_shares: TFinNumber;
            hybrid_bond: TFinNumber;
            reclassification_from_pl_to_equity_with_current_tax_impact: TFinNumber;
            other: TFinNumber;
            fdii: TFinNumber;
            withholding_gross_up: TFinNumber;
            foreign_taxes: TFinNumber;
            royalty_addback: TFinNumber;
            company_car_taxes: TFinNumber;
            grant_income: TFinNumber;
            investment_income: TFinNumber;
            pensions_paid: TFinNumber;
            non_deductible_depreciation_on_company_vehicles: TFinNumber;
            donations: TFinNumber;
            withholding: TFinNumber;
            tax_provision: TFinNumber;
            other_taxes: TFinNumber;
            es_education_surcharge: TFinNumber;
            les_local_education_surcharge: TFinNumber;
        }
    },
    income_transferred_to_or_from_the_tax_group: TFinNumber;
    other_current_income_tax_items: {
        total: TFinNumber;
        effect_of_tax_group_income_tax: TFinNumber;
        effect_of_tax_group_tax_credit: TFinNumber;
        permanent_establishment_branch_taxation: TFinNumber;
        prior_year_adjustments: TFinNumber;
        other_current_tax_items: TFinNumber;
        tax_computation_adjustments: TFinNumber;
        tax_credits: TFinNumber;
        variation_of_reserves_for_tax_contingencies: TFinNumber;
        tax_reassessment: TFinNumber;
        withholding_taxes_on_royalties: TFinNumber;
        withholding_taxes_on_interest: TFinNumber;
        withholding_taxes_on_received_dividends: TFinNumber;
        withholding_taxes_other: TFinNumber;
        adjustment_of_current_income_tax_from_discontinued_activities: TFinNumber;
        domestic_top_up_tax: TFinNumber;
        top_up_tax: TFinNumber;
        arms_length_adjustment: TFinNumber;
        capital_tax: TFinNumber;
        current_tax_charge_foreign_corporation: TFinNumber;
        current_tax_true_up_for_separate_basket_1: TFinNumber;
        current_tax_true_up_for_separate_basket_2: TFinNumber;
        cvae: TFinNumber;
        dividend_taxation_other_than_withholding_taxes: TFinNumber;
        effect_of_tax_group: TFinNumber;
        energy_levy: TFinNumber;
        income_taxes_at_reduced_rates: TFinNumber;
        other_prior_year_payments: TFinNumber;
        other_prior_year_refunds: TFinNumber;
        qualifying_domestic_minimum_top_up_tax: TFinNumber;
        tax_refunds_in_cash: TFinNumber;
        top_up_tax_2: TFinNumber;
        uncertain_tax_position: TFinNumber;
        wealth_tax: TFinNumber;
        items_withholding_taxes_dividends: TFinNumber;
        withholding_taxes_other_revenues: TFinNumber;
        withholding_on_dividends: TFinNumber;
        withholding_tax_other_transactions: TFinNumber;
        dividend_taxation: TFinNumber;
        taxation_effects_of_excluded_gl: TFinNumber;
        other_taxes_classified_as_income_taxes: TFinNumber;
        state_taxes: TFinNumber;
        income_taxes_at_different_rate: TFinNumber;
        other_tax_benefits_or_receivables: TFinNumber;
        tax_contingencies_reserves: TFinNumber;
        payments_expenses_in_consideration_of_tax_contingencies: TFinNumber;
        prior_year_current_income_tax: TFinNumber;
        qualifying_domestic_minimum_top_up_tax_2: TFinNumber;
        tax_group_effects: TFinNumber;
        cfc_taxation: TFinNumber;
        deemed_distribution_tax: TFinNumber;
        non_qualifying_refundable_tax_credits: TFinNumber;
        qualifying_refundable_tax_credits: TFinNumber;
        others_for_tax_proof: TFinNumber;
        income_tax_medical_premiums: TFinNumber;
        other_tax_adjustment: TFinNumber;
    },
    adjustments_on_income_taxes: {
        total: TFinNumber;
        anticipated_taxation_of_dividends: TFinNumber;
        other_deferred_tax_adjustments: TFinNumber;
        level_related_income_tax_contingencies_ias_12: TFinNumber;
        other_current_tax_adjustments: TFinNumber;
    },
    unrecognized_dta: {
        unrecognized_dta_in_package: TFinNumber;
        unrecognition_of_dta_on_tax_losses_and_tax_credits: TFinNumber;
    },
    direct_deferred_tax_adjustments: {
        uncertain_tax_position_deferred_taxes: TFinNumber;
        other_deferred_tax_adjustments: TFinNumber;
        other_direct_dt_from_tax_package: TFinNumber;
    },
    expired_losses_unused_gross_effect: TFinNumber,
    prior_year_adjustment_current: TFinNumber;
    prior_year_adjustment_deferred: TFinNumber;
    prior_year_adjustment_other: TFinNumber;
    other_rate_current: TFinNumber;
    other_rate_deferred: TFinNumber;
    change_in_dta_tax_credits: TFinNumber;
    effect_of_change_in_tax_rate: TFinNumber;
    effect_of_difference_between_current_and_deferred_tax_rate: TFinNumber;
}

export interface IDTXTaxProofValues {
    pbt_impact: ITaxProofPBTImpact,
    taxation: ITaxProofTaxation,
    tax_proof_element: ITaxProofElements;
    calculated_tax_charge: TFinNumber;
    income_tax: ITaxProofIncomeTax,
    unexplained_differences: TFinNumber;
    cross_contrib_values: IDTXTaxProofCrossContribValues;
    delta_in_tax: ITaxProofDeltaInTax;
}

export interface IDTXTaxProofCrossContribValues {
    calculated_tax_charge_cleaned_from_realloc_gaap_and_core?: TFinNumber;
    unexplained_differences_cleaned_from_realloc_gaap_and_core?: TFinNumber;
}

export interface IDTXTaxProofRates {
    rates: ITaxProofRate;
}

export type TDTXTaxProofLine = IDTXTaxBaseSegment & IDTXTaxProofRates & IDTXTaxProofValues & IDTXTaxProofRateParams;


export interface ITaxProofIO {
    origin: TDTXData[];
    value: TDTXTaxProofLine;
}
// one entry per leaf of the tax proof line, keyed by its path joined with '_' ('total' levels collapsed)
export type TTaxProofFlatValues = Record<string, unknown>;
export interface ITaxProofFlatIO {
    origin: TDTXData[];
    value: TTaxProofFlatValues;
}
