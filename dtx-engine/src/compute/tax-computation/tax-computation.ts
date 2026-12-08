import {Sum} from '../../std/operations.ts';
import {EBasket, EDTXStep, ETaxRateMultiplication} from '../../std/dtx-enums.ts';
import {type TDTXData, type IDTXDataIO, toDtxDataIO} from '../../input/data.interfaces.ts';
import type { TDTXRuleValues } from '../../input/rules.interfaces.ts';
import {Max, AovBxCIfBpositive, Multiply, NegAbs} from '@algonomia/ts-shared';
import type {DTXDataRuleMatcher} from '../../rule-matching/dtx-data-rule-matcher.ts';
import type {
TDTXTaxComputationLine,
IDTXTaxComputationValue,
ITaxComputationIO
} from './interface.ts';
import {
    AndFilter,
    CallbackFilter,
    ObjectEqualFilter,
    ObjectInFilter,
    OrFilter
} from '@algonomia/ts-shared';
import {
    GrouperForTaxComputation
} from '../../grouping/grouper-for-tax-computation.ts';
import type { IDeferredReportIO } from '../deferred-tax/interface.ts';
import {dtReportToDtxData} from '../deferred-tax/dt-report-to-dtx-data.ts';

export class ComputeTaxComputation {
    private _taxComputationDataFilterer = new OrFilter<TDTXData>([
        new AndFilter([
            new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
            new ObjectEqualFilter<TDTXData>('dtx_level_1', 'net taxable income'),
            new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_LOCAL, EDTXStep.LOCAL_TO_TAX_STANDARD_RATE])
        ]),
        new AndFilter([
            new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.OTHER_RATE),
            new ObjectEqualFilter<TDTXData>('dtx_level_1', 'net taxable income - other rate'),
            new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.LOCAL_TO_TAX_OTHER_RATE)
        ])
    ]);

    private _tempDiffTPReportFilterer = new AndFilter<IDeferredReportIO>([
        new CallbackFilter<IDeferredReportIO>(x => x.value.dtx_step === EDTXStep.REPORTING_TO_LOCAL),
    ]);

    constructor(private _ruleMatcher: DTXDataRuleMatcher) {}

    compute(dataLines: TDTXData[], levelRelatedDeferredLines: IDeferredReportIO[]): ITaxComputationIO[] {
        const normalized = [
            ...this._normalizeDataLines(dataLines),
            ...this._normalizeDeferredReportLines(levelRelatedDeferredLines)
        ];
        return this._computeForNormalizedLines(normalized);
    }

    private _normalizeDataLines(dataLines: TDTXData[]): IDTXDataIO[] {
        const filteredLines = this._taxComputationDataFilterer.evaluateArray(dataLines);
        return filteredLines.map(x => toDtxDataIO(x));
    }

    private _normalizeDeferredReportLines(deferredReportIos: IDeferredReportIO[]): IDTXDataIO[] {
        const filtered = this._tempDiffTPReportFilterer.evaluateArray(deferredReportIos);
        return filtered.map(x => ({origin: x.origin, value: dtReportToDtxData(x.value)}));
    }

    private _computeForNormalizedLines(normalized: IDTXDataIO[]): ITaxComputationIO[] {
        const grouped = new GrouperForTaxComputation().group(normalized);
        return grouped.map(([segment, lines]) => {
            const ruleLine = this._ruleMatcher.getSegmentRuleValue(
                segment.matched_entity_segmentation, ETaxRateMultiplication.CURRENT_RATE, segment.computed_cit_rate_basket
            );
            const origins = lines.flatMap(x => x.origin);
            const values = lines.flatMap(x => x.value);
            const computedLine = this._getTaxComputationValue(values, ruleLine);
            const taxComputationLine: TDTXTaxComputationLine = {...segment, ...computedLine,
                computed_check: false // see later
            };
            return {origin: origins, value: taxComputationLine};
        });
    }

    private _getTaxComputationValue(lines: TDTXData[], rule: TDTXRuleValues): IDTXTaxComputationValue {
        const sumPriorYearIncomeCore = Sum.operate(...lines.map(x => x.dtx_prior_year_income_core_base));
        const sumPriorYearIncomeNonCore = Sum.operate(...lines.map(x => x.dtx_prior_year_income_non_core_base));
        const sumFinalValuesCore = Sum.operate(...lines.map(x => x.dtx_final_values_core_base));
        const sumFinalValuesNonCore = Sum.operate(...lines.map(x => x.dtx_final_values_non_core_base));
        const sumTaxableIncomeCore = Sum.operate(...lines.map(x => x.dtx_income_core_base));
        const sumTaxableIncomeNonCore = Sum.operate(...lines.map(x => x.dtx_income_non_core_base));

        const sumPriorYearIncome = Sum.operate(sumPriorYearIncomeCore, sumPriorYearIncomeNonCore);
        const sumFinalValues = Sum.operate(sumFinalValuesCore, sumFinalValuesNonCore);
        const sumTaxableIncome = Sum.operate(sumTaxableIncomeCore, sumTaxableIncomeNonCore);

        const rate = rule.dtx_current_year_rate;
        const openingRate = rule.dtx_opening_rate;
        // a null rate only meets Multiply, which treats null and undefined alike
        const rateOperand = rate ?? undefined;
        const openingRateOperand = openingRate ?? undefined;

        const citPriorYearIncome = NegAbs.operate(
            Multiply.operate(openingRateOperand, Max.operate(sumPriorYearIncome, 0))
        );
        const citFinalValues = NegAbs.operate(
            Multiply.operate(openingRateOperand, Max.operate(sumFinalValues, 0))
        );
        const citTaxableIncome = NegAbs.operate(
            Multiply.operate(rateOperand, Max.operate(sumTaxableIncome, 0))
        );

        const citPriorYearIncomeCore = AovBxCIfBpositive.operate(sumPriorYearIncomeCore, sumPriorYearIncome, citPriorYearIncome);
        const citPriorYearIncomeNonCore = AovBxCIfBpositive.operate(sumPriorYearIncomeNonCore, sumPriorYearIncome, citPriorYearIncome);
        const citFinalValuesCore = AovBxCIfBpositive.operate(sumFinalValuesCore, sumFinalValues, citFinalValues);
        const citFinalValuesNonCore = AovBxCIfBpositive.operate(sumFinalValuesNonCore, sumFinalValues, citFinalValues);
        const citTaxableIncomeCore = AovBxCIfBpositive.operate(sumTaxableIncomeCore, sumTaxableIncome, citTaxableIncome);
        const citTaxableIncomeNonCore = AovBxCIfBpositive.operate(sumTaxableIncomeNonCore, sumTaxableIncome, citTaxableIncome);

        return {
            computed_cit_rate_current_year: _nanToUndefined(rate),
            computed_cit_rate_opening: _nanToUndefined(openingRate),
            computed_net_taxable_income_prior_year_income_core: sumPriorYearIncomeCore,
            computed_net_taxable_income_prior_year_income_non_core: sumPriorYearIncomeNonCore,
            computed_net_taxable_income_final_values_core: sumFinalValuesCore,
            computed_net_taxable_income_final_values_non_core: sumFinalValuesNonCore,
            computed_net_taxable_income_core: sumTaxableIncomeCore,
            computed_net_taxable_income_non_core: sumTaxableIncomeNonCore,
            computed_current_cit_prior_year_income_core: citPriorYearIncomeCore,
            computed_current_cit_prior_year_income_non_core: citPriorYearIncomeNonCore,
            computed_current_cit_final_values_core: citFinalValuesCore,
            computed_current_cit_final_values_non_core: citFinalValuesNonCore,
            computed_current_cit_income_core: citTaxableIncomeCore,
            computed_current_cit_income_non_core: citTaxableIncomeNonCore
        }
    }
}


// isNaN semantics: undefined and NaN become undefined, null is kept
function _nanToUndefined(rate: number | null | undefined): number | null | undefined {
    return rate === undefined || Number.isNaN(rate) ? undefined : rate;
}
