import {describe, expect, it} from 'vitest';
import type { TDTXData } from '../src/input/data.interfaces.ts';
import {DtxMock1} from './mocks/mocks-1.ts';
import {
    EBasket,
    EDTXContributionLevel,
    EDTXCoreNonCore,
    EDTXStep,
    ETaxRateMultiplication,
    ETypeOfDifference
} from '../src/std/dtx-enums.ts';
import {DTXDataRuleMatcher} from '../src/rule-matching/dtx-data-rule-matcher.ts';
import {
    changeInDtaTaxCreditCalculator
} from '../src/compute/tax-proof/calculators/concrete/change-in-dta-tax-credits.ts';
import {ComputeTaxComputation} from '../src/compute/tax-computation/tax-computation.ts';
import type { TDTXTaxComputationLine } from '../src/compute/tax-computation/interface.ts';
import {
    otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator,
    otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator
} from '../src/compute/tax-proof/calculators/concrete/other-current-income-tax-items.ts';
import {
    permanentDifferencesCarsExpensesCalculator
} from '../src/compute/tax-proof/calculators/concrete/permanent-differences.ts';

describe('DTXTaxProofCalculatorsTests', () => {
    it('change_in_dta_tax_credit_calculator', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_primary_account: 'tax credits',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.TAX_LOSSES_AND_TAX_CREDITS
            }, {...DtxMock1.dtxLine1, dtx_primary_account: 'TOTO',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.TAX_LOSSES_AND_TAX_CREDITS
            }, {...DtxMock1.dtxLine1, dtx_primary_account: 'TOTO',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.SEPARATE_TO_CONTRIBUTION
            }
        ];
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(() => {
            changeInDtaTaxCreditCalculator.execute(lines, EDTXContributionLevel.Local, EDTXCoreNonCore.Core, ruleMatcher);
            changeInDtaTaxCreditCalculator.execute(lines, EDTXContributionLevel.Reporting, EDTXCoreNonCore.Core, ruleMatcher);
            changeInDtaTaxCreditCalculator.execute(lines, EDTXContributionLevel.Separate, EDTXCoreNonCore.Core, ruleMatcher);
            changeInDtaTaxCreditCalculator.execute(lines, EDTXContributionLevel.Contribution, EDTXCoreNonCore.Core, ruleMatcher);
        }).not.toThrow();
    });

    it('current_tax_items_from_tax_package_calculator', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_primary_account: 'tax credits',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.SEPARATE_TO_CONTRIBUTION,
                dtx_type_of_difference: ETypeOfDifference.OTHER_CURRENT_INCOME_TAX_ITEMS,
                dtx_sub_account: 'variation of reserves for tax contingencies (utp)'
            }, DtxMock1.dtxLine1, DtxMock1.dtxLine2,
            {...DtxMock1.dtxLine1, dtx_level_1: 'net taxable income', dtx_primary_account: 'tax credits',
                dtx_basket: EBasket.STANDARD, dtx_tax_rate_multiplication: ETaxRateMultiplication.CURRENT_RATE,
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_type_of_difference: ETypeOfDifference.COMPUTED_CURRENT_CIT,
                dtx_sub_account: 'variation of reserves for tax contingencies (utp)'
            }
        ];
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        const computeTaxComputation = new ComputeTaxComputation(ruleMatcher);
        const io = computeTaxComputation.compute(lines, []);
        const reverseMapTaxComputationIo = new Map<TDTXData, TDTXTaxComputationLine>();
        io.forEach((taxComputationIo) => {
            taxComputationIo.origin.forEach(line => {
                reverseMapTaxComputationIo.set(line, taxComputationIo.value);
            });
        });
        expect(reverseMapTaxComputationIo).toBeDefined();
    });

    it('other_current_income_tax_items_effect_of_tax_group_income_tax_calculator', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_primary_account: 'primary account',
                dtx_step: EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
                dtx_basket: EBasket.STANDARD,
                dtx_type_of_difference: ETypeOfDifference.OTHER_CURRENT_INCOME_TAX_ITEMS,
                dtx_sub_account: 'effect of tax group income tax',
                dtx_income_core_base: 10000
            }, DtxMock1.dtxLine1, DtxMock1.dtxLine2,
            {...DtxMock1.dtxLine1, dtx_level_1: 'income tax (current + deferred) in local gaap',
                dtx_basket: EBasket.STANDARD
            }
        ];
        expect(() => {
            otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator.execute(lines, EDTXContributionLevel.Local, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator.execute(lines, EDTXContributionLevel.Reporting, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator.execute(lines, EDTXContributionLevel.Separate, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator.execute(lines, EDTXContributionLevel.Contribution, EDTXCoreNonCore.Core);
        }).not.toThrow();
    });

    it('other_current_income_tax_items_variation_of_reserves_for_tax_contingencies_calculator', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_primary_account: 'primary account',
                dtx_step: EDTXStep.REPORTING_TO_SEPARATE,
                dtx_basket: EBasket.STANDARD,
                dtx_type_of_difference: ETypeOfDifference.OTHER_CURRENT_INCOME_TAX_ITEMS,
                dtx_sub_account: 'variation of reserves for tax contingencies (utp)',
                dtx_income_core_base: 10000
            }, DtxMock1.dtxLine1, DtxMock1.dtxLine2,
            {...DtxMock1.dtxLine1, dtx_level_1: 'income tax (current + deferred) in local gaap',
                dtx_basket: EBasket.STANDARD
            }
        ];
        expect(() => {
            otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator.execute(lines, EDTXContributionLevel.Local, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator.execute(lines, EDTXContributionLevel.Reporting, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator.execute(lines, EDTXContributionLevel.Separate, EDTXCoreNonCore.Core);
            otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator.execute(lines, EDTXContributionLevel.Contribution, EDTXCoreNonCore.Core);
        }).not.toThrow();
    });

    it('permanent_differences_cars_expenses_calculator', () => {
        const lines: TDTXData[] = [
            {...DtxMock1.dtxLine1, dtx_primary_account: 'employees',
                dtx_sub_account: 'cars expenses (limitation of depreciation, tax, fuel…)',
                dtx_step: EDTXStep.REPORTING_TO_SEPARATE,
                dtx_basket: EBasket.STANDARD,
                dtx_type_of_difference: ETypeOfDifference.PERMANENT_DIFFERENCES,
                dtx_income_core_base: 10000
            }, DtxMock1.dtxLine1, DtxMock1.dtxLine2,
            {...DtxMock1.dtxLine1, dtx_level_1: 'income tax (current + deferred) in local gaap',
                dtx_basket: EBasket.STANDARD
            }
        ];
        expect(() => {
            permanentDifferencesCarsExpensesCalculator.execute(lines, EDTXContributionLevel.Local, EDTXCoreNonCore.Core, 0.2);
            permanentDifferencesCarsExpensesCalculator.execute(lines, EDTXContributionLevel.Reporting, EDTXCoreNonCore.Core, 0.2);
            permanentDifferencesCarsExpensesCalculator.execute(lines, EDTXContributionLevel.Separate, EDTXCoreNonCore.Core, 0.2);
            permanentDifferencesCarsExpensesCalculator.execute(lines, EDTXContributionLevel.Contribution, EDTXCoreNonCore.Core, 0.2);
        }).not.toThrow();
    });
});
