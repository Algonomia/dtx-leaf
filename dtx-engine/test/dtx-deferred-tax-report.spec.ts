import {describe, expect, it} from 'vitest';
import {DtxMock1} from './mocks/mocks-1.ts';
import {DTXDataRuleMatcher} from '../src/rule-matching/dtx-data-rule-matcher.ts';
import type { TDTXData } from '../src/input/data.interfaces.ts';
import {EBasket, EDTXStep, ETaxRateMultiplication, ETypeOfDifference} from '../src/std/dtx-enums.ts';
import {ComputeDeferredTaxReport} from '../src/compute/deferred-tax/deferred-tax-report.ts';

describe('DTXDeferredTaxReportTests', () => {
    it('computes deferred tax report', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_type_of_difference: ETypeOfDifference.UNRECOGNIZED_DTA
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'Net Taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_type_of_difference: ETypeOfDifference.TEMPORARY_DIFFERENCES
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_OTHER_RATE,
                dtx_primary_account: 'ordinary tax losses or other tax losses',
                dtx_type_of_difference: ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS
            },
            {...DtxMock1.dtxLine1, dtx_level_1: 'BOBOF',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_type_of_difference: ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS
            }, // must be eliminated
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE,
                dtx_type_of_difference: ETypeOfDifference.TEMPORARY_DIFFERENCES},
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.OTHER_RATE, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_type_of_difference: ETypeOfDifference.TEMPORARY_DIFFERENCES},
        ];
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        const deferredTaxReportCalculator = new ComputeDeferredTaxReport(ruleMatcher);
        const fullTpReport = deferredTaxReportCalculator.compute(lines);

        expect(fullTpReport.length).toBe(4);
    });
});
