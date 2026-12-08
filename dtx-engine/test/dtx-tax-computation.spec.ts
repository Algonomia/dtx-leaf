import {describe, expect, it} from 'vitest';
import {DtxMock1} from './mocks/mocks-1.ts';
import {DTXDataRuleMatcher} from '../src/rule-matching/dtx-data-rule-matcher.ts';
import {ComputeTaxComputation} from '../src/compute/tax-computation/tax-computation.ts';
import type { TDTXData } from '../src/input/data.interfaces.ts';
import {EBasket, EDTXStep, ETaxRateMultiplication} from '../src/std/dtx-enums.ts';

describe('DTXTaxComputationTests', () => {
    it('computes tax computation correctly', () => {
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
            }, // must be eliminated
            {...DtxMock1.dtxLine1, dtx_level_1: 'BOBOF',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE
            }, // must be eliminated
            {...DtxMock1.dtxLine2, dtx_level_1: 'net taxable income', dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.DEFERRED_RATE},
        ];
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        const taxComputationCalculator = new ComputeTaxComputation(ruleMatcher);
        const taxComputationIos = taxComputationCalculator.compute(lines, []);

        expect(taxComputationIos.length).toBe(2);
        expect(taxComputationIos[0].origin.length).toBe(2);
        expect(taxComputationIos[1].origin.length).toBe(1);
        expect(taxComputationIos[0].value.computed_cit_rate_current_year).toBe(0.55);
        expect(taxComputationIos[1].value.computed_cit_rate_current_year).toBe(0.55);
    });
});
