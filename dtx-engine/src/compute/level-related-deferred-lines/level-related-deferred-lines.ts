import {Sum} from '../../std/operations.ts';
import {Opposite} from '@algonomia/ts-shared';
import {EBasket, EDTXSign, EDTXStep, EExpiration, ENature, ETaxRateMultiplication, ETypeOfDifference} from '../../std/dtx-enums.ts';
import {AGrouper} from '@algonomia/ts-shared';
import {AndFilter, CallbackFilter} from '@algonomia/ts-shared';
import type {DTXDataRuleMatcher} from '../../rule-matching/dtx-data-rule-matcher.ts';
import {SegmentComparator} from '@algonomia/ts-shared';
import type {
IDeferredReportIO,
TDTXDeferredTaxReportLine,
IDTXDeferredTaxReportSegment,
IDTXDeferredTaxReportValue,
} from '../deferred-tax/interface.ts';

type _TOverrideSegment = Omit<IDTXDeferredTaxReportSegment, 'dtx_entity_segmentation' | 'dtx_free_account_segmentation'>;
type _TDeferredReportStepGroupKey = Pick<
    IDTXDeferredTaxReportSegment,
    'dtx_entity_segmentation' | 'dtx_free_account_segmentation' | 'dtx_step'
>;
type _TDeferredReportGroupKey = Pick<
    IDTXDeferredTaxReportSegment,
    'dtx_entity_segmentation' | 'dtx_free_account_segmentation'
>;
class DeferredReportStepGrouper extends AGrouper<IDeferredReportIO, unknown, _TDeferredReportStepGroupKey> {
    protected __getKeys(line: IDeferredReportIO): unknown[] {
        return [
            SegmentComparator.getGroupSegmentKey(line.value.dtx_entity_segmentation),
            SegmentComparator.getGroupSegmentKey(line.value.dtx_free_account_segmentation),
            line.value.dtx_step,
        ];
    }
    protected __getGrouping(line: IDeferredReportIO): _TDeferredReportStepGroupKey {
        return {
            dtx_entity_segmentation: line.value.dtx_entity_segmentation,
            dtx_free_account_segmentation: line.value.dtx_free_account_segmentation,
            dtx_step: line.value.dtx_step
        };
    }
}
class DeferredReportStdGrouper extends AGrouper<IDeferredReportIO, unknown, _TDeferredReportGroupKey> {
    protected __getKeys(line: IDeferredReportIO): unknown[] {
        return [
            SegmentComparator.getGroupSegmentKey(line.value.dtx_entity_segmentation),
            SegmentComparator.getGroupSegmentKey(line.value.dtx_free_account_segmentation)
        ];
    }
    protected __getGrouping(line: IDeferredReportIO): _TDeferredReportGroupKey {
        return {
            dtx_entity_segmentation: line.value.dtx_entity_segmentation,
            dtx_free_account_segmentation: line.value.dtx_free_account_segmentation
        };
    }
}

const _temporaryDifferences = new CallbackFilter<IDeferredReportIO>(
    x => x.value.dtx_type_of_difference === ETypeOfDifference.TEMPORARY_DIFFERENCES
);

function _stepIn(steps: EDTXStep[]) {
    return new CallbackFilter<IDeferredReportIO>(x => steps.includes(x.value.dtx_step));
}

export class ComputeLevelRelatedDeferredLines {
    private _levelRelatedDeferredFilterer = new AndFilter<IDeferredReportIO>([
        _temporaryDifferences,
        _stepIn([EDTXStep.CONTRIBUTION_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING, EDTXStep.REPORTING_TO_LOCAL]),
    ]);

    private _deferedTaxRecognizedInLocalGaapTPReportFilterer = new AndFilter<IDeferredReportIO>([
        _temporaryDifferences,
        _stepIn([EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, EDTXStep.LOCAL_TO_TAX_OTHER_RATE]),
        new CallbackFilter((x: IDeferredReportIO) => {
            const rule = this._ruleMatcher.getSegmentRuleValue(
                x.value.dtx_entity_segmentation, x.value.dtx_tax_rate_multiplication, x.value.dtx_basket
            );
            return rule.dtx_deferred_tax_recognized_in_local_gaap === false;
        }),
    ]);

    private _levelRelatedDeferredSegments: _TOverrideSegment[] = [
        {
            dtx_step: EDTXStep.CONTRIBUTION_TO_SEPARATE,
            dtx_level_1: 'income tax (current + deferred) in reporting',
            dtx_level_2: 'income tax (current + deferred) in separate gaap',
            dtx_level_3: 'adjustments on income taxes',
            dtx_level_4: 'n.a.',
            dtx_level_5: 'n.a.',
            dtx_alternate_1: 'net equity from financial reporting',
            dtx_alternate_2: 'net equity under separate gaap',
            dtx_type_of_difference: ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES,
            dtx_primary_account: 'deferred income tax',
            dtx_sub_account: 'level related deferred tax',
            dtx_expiration: EExpiration.NA,
            dtx_basket: EBasket.STANDARD,
            dtx_nature: ENature.Base,
            dtx_tax_rate_multiplication: ETaxRateMultiplication.NA,
            dtx_sign: EDTXSign.Positive,
        },
        {
            dtx_step: EDTXStep.REPORTING_TO_LOCAL,
            dtx_level_1: 'net taxable income',
            dtx_level_2: 'gross taxable income',
            dtx_level_3: 'income tax (current + deferred) in local gaap',
            dtx_level_4: 'adjustments on income taxes',
            dtx_level_5: 'n.a.',
            dtx_alternate_1: 'net taxable income',
            dtx_alternate_2: 'net equity under local gaap',
            dtx_type_of_difference: ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES,
            dtx_primary_account: 'deferred income tax',
            dtx_sub_account: 'level related deferred tax',
            dtx_expiration: EExpiration.NA,
            dtx_basket: EBasket.STANDARD,
            dtx_nature: ENature.Base,
            dtx_tax_rate_multiplication: ETaxRateMultiplication.NA,
            dtx_sign: EDTXSign.Positive,
        },
        {
            dtx_step: EDTXStep.SEPARATE_TO_REPORTING,
            dtx_level_1: 'income tax (current + deferred) in reporting',
            dtx_level_2: 'adjustments on income taxes',
            dtx_level_3: 'n.a.',
            dtx_level_4: 'n.a.',
            dtx_level_5: 'n.a.',
            dtx_alternate_1: 'net equity from financial reporting',
            dtx_alternate_2: 'separate to reporting adjustments',
            dtx_type_of_difference: ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES,
            dtx_primary_account: 'deferred income tax',
            dtx_sub_account: 'level related deferred tax',
            dtx_expiration: EExpiration.NA,
            dtx_basket: EBasket.STANDARD,
            dtx_nature: ENature.Base,
            dtx_tax_rate_multiplication: ETaxRateMultiplication.NA,
            dtx_sign: EDTXSign.Positive,
        },
    ];

    private _deferedTaxRecognizedInLocalGaapSegment: _TOverrideSegment = {
        dtx_step: EDTXStep.REPORTING_TO_LOCAL,
        dtx_level_1: 'net taxable income',
        dtx_level_2: 'gross taxable income',
        dtx_level_3: 'income tax (current + deferred) in local gaap',
        dtx_level_4: 'adjustments on income taxes',
        dtx_level_5: 'n.a.',
        dtx_alternate_1: 'net taxable income',
        dtx_alternate_2: 'net equity under Local gaap',
        dtx_type_of_difference: ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES,
        dtx_primary_account: 'deferred income tax',
        dtx_sub_account: 'unrecognition of deferred taxes in local gaap',
        dtx_expiration: EExpiration.NA,
        dtx_basket: EBasket.STANDARD,
        dtx_nature: ENature.Base,
        dtx_tax_rate_multiplication: ETaxRateMultiplication.NA,
        dtx_sign: EDTXSign.Positive,
    };

    constructor(private _ruleMatcher: DTXDataRuleMatcher) {}

    compute(fullTpReport: IDeferredReportIO[]): IDeferredReportIO[] {
        return [
            ...this._computeLevelRelatedDeferred(fullTpReport),
            ...this._computeDeferedTaxRecognizedInLocalGaapTPReport(fullTpReport)
        ];
    }

    private _computeLevelRelatedDeferred(fullTpReport: IDeferredReportIO[]): IDeferredReportIO[] {
        const filteredIos = this._levelRelatedDeferredFilterer.evaluateArray(fullTpReport);
        const grouper = new DeferredReportStepGrouper();
        return grouper.group(filteredIos).map(([group, groupLines]) => {
            const origin = groupLines.flatMap(x => x.origin);
            const value: IDTXDeferredTaxReportValue = this._aggregateGroupValues(groupLines, true);
            const overrideSegment = this._levelRelatedDeferredSegments.find(x => x.dtx_step === group.dtx_step);
            if (overrideSegment === undefined) {
                // unreachable: _levelRelatedDeferredFilterer keeps only the steps with an override segment
                throw new Error(`no level related deferred segment for step ${group.dtx_step}`);
            }
            const line: TDTXDeferredTaxReportLine = {...group, ...overrideSegment, ...value};
            return {origin: origin, value: line};
        });
    }

    private _computeDeferedTaxRecognizedInLocalGaapTPReport(fullTpReport: IDeferredReportIO[]): IDeferredReportIO[] {
        const filteredIos = this._deferedTaxRecognizedInLocalGaapTPReportFilterer.evaluateArray(fullTpReport);
        const grouper = new DeferredReportStdGrouper();
        return grouper.group(filteredIos).map(([group, groupLines]) => {
            const origin = groupLines.flatMap(x => x.origin);
            const value: IDTXDeferredTaxReportValue = this._aggregateGroupValues(groupLines, true);
            const line: TDTXDeferredTaxReportLine = {...group, ...this._deferedTaxRecognizedInLocalGaapSegment, ...value};
            return {origin: origin, value: line};
        });
    }

    private _aggregateGroupValues(groupLines: IDeferredReportIO[], shouldInverseSign = false): IDTXDeferredTaxReportValue {
        const sum = ((key: keyof IDTXDeferredTaxReportValue) => {
            const sum = Sum.operate(...groupLines.map(x => x.value[key]));
            if (shouldInverseSign) {
                return Opposite.operate(sum);
            }
            return sum;
        });
        return {
            prior_year_income_core: sum('prior_year_income_core'),
            prior_year_income_non_core: sum('prior_year_income_non_core'),
            final_values_core: sum('final_values_core'),
            final_values_non_core: sum('final_values_non_core'),
            opening: sum('opening'),
            perimeter_entry: sum('perimeter_entry'),
            change_in_consolidation_method: sum('change_in_consolidation_method'),
            change_in_accounting_policy: sum('change_in_accounting_policy'),
            dividends_paid: sum('dividends_paid'),
            true_up_pnl_core: sum('true_up_pnl_core'),
            true_up_pnl_non_core: sum('true_up_pnl_non_core'),
            income_input_core: sum('income_input_core'),
            income_input_non_core: sum('income_input_non_core'),
            change_in_tax_rate_pnl_only_for_tax: sum('change_in_tax_rate_pnl_only_for_tax'),
            opening_correction_pnl: sum('opening_correction_pnl'),
            oci: sum('oci'),
            change_in_tax_rate_oci_only_for_tax: sum('change_in_tax_rate_oci_only_for_tax'),
            in_year_change_in_scope: sum('in_year_change_in_scope'),
            reclass_and_other: sum('reclass_and_other'),
            perimeter_exit: sum('perimeter_exit'),
            cta: sum('cta'),
            closing: sum('closing'),
        };
    }
}
