import {describe, expect, it} from 'vitest';
import type { TDTXData } from '../src/input/data.interfaces.ts';
import {DtxMock1} from './mocks/mocks-1.ts';
import {EBasket, EDTXStep, ETaxRateMultiplication, ETypeOfDifference} from '../src/std/dtx-enums.ts';
import {DTXDataRuleMatcher} from '../src/rule-matching/dtx-data-rule-matcher.ts';
import {ComputeTaxComputation} from '../src/compute/tax-computation/tax-computation.ts';
import {ComputeDeferredTaxReport} from '../src/compute/deferred-tax/deferred-tax-report.ts';
import {ComputeLevelRelatedDeferredLines} from '../src/compute/level-related-deferred-lines/level-related-deferred-lines.ts';
import {ComputeTaxProof} from '../src/compute/tax-proof/tax-proof.ts';
import type { TDTXTaxProofParams } from '../src/compute/tax-proof/interface.ts';

describe('DTXTaxProofComputationTests', () => {
    it('computes full tax proof pipeline', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_OTHER_RATE
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'BOBOF',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE
            },
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE},
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.OTHER_RATE, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE},
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_type_of_difference: ETypeOfDifference.UNRECOGNIZED_DTA
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_type_of_difference: ETypeOfDifference.TEMPORARY_DIFFERENCES
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_OTHER_RATE,
                dtx_type_of_difference: ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS,
                dtx_primary_account: 'ordinary tax losses or other tax losses'
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'BOBOF',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_type_of_difference: ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS
            },
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE,
                dtx_type_of_difference: ETypeOfDifference.TEMPORARY_DIFFERENCES},
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.OTHER_RATE, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE},
            {...DtxMock1.dtxLine2, dtx_level_1: 'net equity under group gaap', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE},
            {...DtxMock1.dtxLine2, dtx_level_1: 'net equity under group gaap', dtx_primary_account: 'effect of taxes not based on income', dtx_sub_account: 'of which losses having expired unused', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE},
            {...DtxMock1.dtxLine2, dtx_level_1: 'net equity under group gaap', dtx_primary_account: 'effect of taxes not based on income', dtx_sub_account: 'of which losses having expired unused', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE},
            {...DtxMock1.dtxLine2, dtx_level_2: 'net equity under separate gaap', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE}
        ];
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        const taxComputationCalculator = new ComputeTaxComputation(ruleMatcher);
        const deferredTaxReportCalculator = new ComputeDeferredTaxReport(ruleMatcher);
        const levelRelatedDeferredLinesCalculator = new ComputeLevelRelatedDeferredLines(ruleMatcher);
        const fullTpReport = deferredTaxReportCalculator.compute(lines);
        const levelRelatedDeferredLines = levelRelatedDeferredLinesCalculator.compute(fullTpReport);
        const taxComputationIos = taxComputationCalculator.compute(lines, levelRelatedDeferredLines);
        const params: TDTXTaxProofParams = {
            group_reference_rate_as_group: false,
            group_reference_rate_as_local: true,
            flat_result: false
        };
        const taxProofComputation = new ComputeTaxProof(ruleMatcher, params);

        expect(() => {
            taxProofComputation.compute(lines, taxComputationIos, fullTpReport, []);
        }).not.toThrow();
    });
});
