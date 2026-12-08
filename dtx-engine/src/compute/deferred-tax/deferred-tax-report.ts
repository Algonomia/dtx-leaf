import type {TDTXAmountKey} from '../../input/data.interfaces.ts';
import {Sum} from '../../std/operations.ts';
import type { TDTXData } from '../../input/data.interfaces.ts';
import {EDTXPeriod, EDTXSign, ENature, ETaxRateMultiplication, ETypeOfDifference} from '../../std/dtx-enums.ts';
import type {DTXDataRuleMatcher} from '../../rule-matching/dtx-data-rule-matcher.ts';
import {DTXRateFetcher} from '../../rule-matching/dtx-rate-fetcher.ts';
import type {
IDeferredReportIO,
IDTXDeferredTaxReportSegment,
IDTXDeferredTaxReportValue
} from './interface.ts';
import {
    AndFilter,
    ObjectEqualFilter,
    ObjectInFilter,
    OrFilter
} from '@algonomia/ts-shared';
import type { TRate } from '../../std/std-types.ts';
import {Multiply, Opposite, Subtract, TransformNaNToUndefined} from '@algonomia/ts-shared';

export class ComputeDeferredTaxReport {
    private _deferredLinesFilter = new OrFilter<TDTXData>([
        new ObjectInFilter<TDTXData>('dtx_type_of_difference', [ETypeOfDifference.TEMPORARY_DIFFERENCES, ETypeOfDifference.DIRECT_DEFERRED_TAX_ADJUSTMENTS, ETypeOfDifference.UNRECOGNIZED_DTA]),
        new AndFilter<TDTXData>([
            new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS),
            new ObjectInFilter<TDTXData>('dtx_sub_account', ['ordinary tax losses', 'other tax losses', 'deferred tax on tax credits'])
        ]),
        new AndFilter<TDTXData>([
            new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES),
            new ObjectInFilter<TDTXData>('dtx_sub_account', ['anticipated taxation of dividends', 'other deferred tax adjustments'])
        ])
    ]);

    constructor(private _ruleMatcher: DTXDataRuleMatcher) {}

    compute(dataLines: TDTXData[]): IDeferredReportIO[] {
        const filteredDataLines = this._deferredLinesFilter.evaluateArray(dataLines);
        return this._computeFilteredDeferredReports(filteredDataLines);
    }

    private _computeFilteredDeferredReports(lines: TDTXData[]): IDeferredReportIO[] {
        return lines.map(line => {
            const segment = this._getLineDeferredReportSegment(line);
            const value = this._getLineDeferredReportValue(line);
            const deferredLine = {...segment, ...value};
            return {
                origin: [line],
                value: deferredLine
            }
        })
    }

    private _getLineDeferredReportSegment(line: TDTXData): IDTXDeferredTaxReportSegment {
        return {
            dtx_entity_segmentation: line.dtx_entity_segmentation,
            dtx_free_account_segmentation: line.dtx_free_account_segmentation,
            dtx_type_of_difference: line.dtx_type_of_difference,
            dtx_sub_account: line.dtx_sub_account,
            dtx_primary_account: line.dtx_primary_account,
            dtx_level_5: line.dtx_level_5,
            dtx_level_4: line.dtx_level_4,
            dtx_level_3: line.dtx_level_3,
            dtx_level_2: line.dtx_level_2,
            dtx_level_1: line.dtx_level_1,
            dtx_alternate_1: line.dtx_alternate_1,
            dtx_alternate_2: line.dtx_alternate_2,
            dtx_nature: line.dtx_nature,
            dtx_step: line.dtx_step,
            dtx_sign: line.dtx_sign,
            dtx_expiration: line.dtx_expiration,
            dtx_basket: line.dtx_basket,
            dtx_tax_rate_multiplication: line.dtx_tax_rate_multiplication,
        };
    }

    private _getLineDeferredReportValue(line: TDTXData): IDTXDeferredTaxReportValue {
        const taxTreatment = this._computeTaxTreatment(line);
        const baseTreatment = this._computeBaseTreatment(line);

        return {
            prior_year_income_core: Sum.operate(taxTreatment.prior_year_income_core, baseTreatment.prior_year_income_core),
            prior_year_income_non_core: Sum.operate(taxTreatment.prior_year_income_non_core, baseTreatment.prior_year_income_non_core),
            final_values_core: Sum.operate(taxTreatment.final_values_core, baseTreatment.final_values_core),
            final_values_non_core: Sum.operate(taxTreatment.final_values_non_core, baseTreatment.final_values_non_core),
            opening: Sum.operate(taxTreatment.opening, baseTreatment.opening),
            perimeter_entry: Sum.operate(taxTreatment.perimeter_entry, baseTreatment.perimeter_entry),
            change_in_consolidation_method: Sum.operate(taxTreatment.change_in_consolidation_method, baseTreatment.change_in_consolidation_method),
            change_in_accounting_policy: Sum.operate(taxTreatment.change_in_accounting_policy, baseTreatment.change_in_accounting_policy),
            dividends_paid: Sum.operate(taxTreatment.dividends_paid, baseTreatment.dividends_paid),
            true_up_pnl_core: Sum.operate(taxTreatment.true_up_pnl_core, baseTreatment.true_up_pnl_core),
            true_up_pnl_non_core: Sum.operate(taxTreatment.true_up_pnl_non_core, baseTreatment.true_up_pnl_non_core),
            income_input_core: Sum.operate(taxTreatment.income_input_core, baseTreatment.income_input_core),
            income_input_non_core: Sum.operate(taxTreatment.income_input_non_core, baseTreatment.income_input_non_core),
            change_in_tax_rate_pnl_only_for_tax: Sum.operate(taxTreatment.change_in_tax_rate_pnl_only_for_tax, baseTreatment.change_in_tax_rate_pnl_only_for_tax),
            opening_correction_pnl: Sum.operate(taxTreatment.opening_correction_pnl, baseTreatment.opening_correction_pnl),
            oci: Sum.operate(taxTreatment.oci, baseTreatment.oci),
            change_in_tax_rate_oci_only_for_tax: Sum.operate(taxTreatment.change_in_tax_rate_oci_only_for_tax, baseTreatment.change_in_tax_rate_oci_only_for_tax),
            in_year_change_in_scope: Sum.operate(taxTreatment.in_year_change_in_scope, baseTreatment.in_year_change_in_scope),
            reclass_and_other: Sum.operate(taxTreatment.reclass_and_other, baseTreatment.reclass_and_other),
            perimeter_exit: Sum.operate(taxTreatment.perimeter_exit, baseTreatment.perimeter_exit),
            cta: Sum.operate(taxTreatment.cta, baseTreatment.cta),
            closing: Sum.operate(taxTreatment.closing, baseTreatment.closing)
        };
    }

    private _computeTaxTreatment(line: TDTXData): IDTXDeferredTaxReportValue {
        const sign = line.dtx_sign === EDTXSign.Negative ? -1 : 1;
        const changeInTaxRateOciTax = line.dtx_change_in_tax_rate_oci_tax ?
            Multiply.operate(sign, line.dtx_change_in_tax_rate_oci_tax) :
            line.dtx_change_in_tax_rate_oci_tax;
        return {
            prior_year_income_core: 0,
            prior_year_income_non_core: 0,
            final_values_core: 0,
            final_values_non_core: 0,
            opening: line.dtx_opening_tax,
            perimeter_entry: line.dtx_perimeter_entry_tax,
            change_in_consolidation_method: line.dtx_change_in_consolidation_method_tax,
            change_in_accounting_policy: line.dtx_change_in_accounting_policy_tax,
            dividends_paid: line.dtx_dividends_paid_tax,
            true_up_pnl_core: line.dtx_true_up_pnl_core_tax,
            true_up_pnl_non_core: line.dtx_true_up_pnl_non_core_tax,
            income_input_core: line.dtx_income_core_tax,
            income_input_non_core: line.dtx_income_non_core_tax,
            change_in_tax_rate_pnl_only_for_tax: line.dtx_change_in_tax_rate_pnl_tax,
            opening_correction_pnl: line.dtx_opening_correction_pnl_tax,
            oci: line.dtx_oci_tax,
            change_in_tax_rate_oci_only_for_tax: changeInTaxRateOciTax,
            in_year_change_in_scope: line.dtx_in_year_change_in_scope_tax,
            reclass_and_other: line.dtx_reclass_and_other_tax,
            perimeter_exit: line.dtx_perimeter_exit_tax,
            cta: line.dtx_cta_tax,
            closing: line.dtx_closing_tax
        }
    }

    private _computeBaseTreatment(line: TDTXData): IDTXDeferredTaxReportValue {
        const sign = line.dtx_sign === EDTXSign.Negative ? -1 : 1;
        const openingRate = DTXRateFetcher.getDTXLineRate(line, this._ruleMatcher, EDTXPeriod.OPENING);
        const currentRate = DTXRateFetcher.getDTXLineRate(line, this._ruleMatcher, EDTXPeriod.CURRENT);
        const closingRate = DTXRateFetcher.getDTXLineRate(line, this._ruleMatcher, EDTXPeriod.CLOSING);
        const nature = line.dtx_nature;
        const typeOfDifference = line.dtx_type_of_difference;
        const taxMultiplication = line.dtx_tax_rate_multiplication;

        const transformValue = ((k: TDTXAmountKey, rate: TRate) => {
            let value = undefined;
            if (nature === ENature.Base || typeOfDifference === ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES) {
                if (taxMultiplication === ETaxRateMultiplication.NA) {
                    value = undefined;
                } else {
                    value = Multiply.operate(line[k], sign * Number(rate));
                }
            } else if (nature === ENature.Tax) {
                value = line[k];
            }
            return TransformNaNToUndefined.operate(value);
        });

        const baseTreatment: IDTXDeferredTaxReportValue = {
            prior_year_income_core: transformValue('dtx_prior_year_income_core_base', openingRate),
            prior_year_income_non_core: transformValue('dtx_prior_year_income_non_core_base', openingRate),
            final_values_core: transformValue('dtx_final_values_core_base', openingRate),
            final_values_non_core: transformValue('dtx_final_values_non_core_base', openingRate),
            opening: transformValue('dtx_opening_base', openingRate),
            perimeter_entry: transformValue('dtx_perimeter_entry_base', openingRate),
            change_in_consolidation_method: transformValue('dtx_change_in_consolidation_method_base', openingRate),
            change_in_accounting_policy: transformValue('dtx_change_in_accounting_policy_base', currentRate),
            dividends_paid: transformValue('dtx_dividends_paid_base', currentRate),
            true_up_pnl_core: Subtract.operate(
                transformValue('dtx_final_values_core_base', openingRate),
                transformValue('dtx_prior_year_income_core_base', openingRate)
            ),
            true_up_pnl_non_core: Subtract.operate(
                transformValue('dtx_final_values_non_core_base', openingRate),
                transformValue('dtx_prior_year_income_non_core_base', openingRate)
            ),
            income_input_core: transformValue('dtx_income_core_base', currentRate),
            income_input_non_core: transformValue('dtx_income_non_core_base', currentRate),
            change_in_tax_rate_pnl_only_for_tax: 0,
            opening_correction_pnl: transformValue('dtx_opening_correction_pnl_base', currentRate),
            oci: transformValue('dtx_oci_base', currentRate),
            change_in_tax_rate_oci_only_for_tax: 0,
            in_year_change_in_scope: transformValue('dtx_in_year_change_in_scope_base', currentRate),
            reclass_and_other: transformValue('dtx_reclass_and_other_base', currentRate),
            perimeter_exit: transformValue('dtx_perimeter_exit_base', closingRate),
            cta: transformValue('dtx_cta_base', currentRate),
            closing: transformValue('dtx_closing_base', closingRate)
        }

        baseTreatment.change_in_tax_rate_pnl_only_for_tax =
            this._getChangeTaxRatePnlInBaseTreatment(baseTreatment);

        return baseTreatment;
    }

    private _getChangeTaxRatePnlInBaseTreatment(baseTreatment: IDTXDeferredTaxReportValue) {
        const keyCallback = (key: keyof IDTXDeferredTaxReportValue) => {
            if (key === 'closing') {
                return baseTreatment[key];
            } else {
                return Opposite.operate(baseTreatment[key]);
            }
        };
        const allKeys = Array.from(Object.keys(baseTreatment)) as (keyof IDTXDeferredTaxReportValue)[];
        const allNumbers = allKeys.map(key => keyCallback(key));
        return Sum.operate(...allNumbers);
    }
}
