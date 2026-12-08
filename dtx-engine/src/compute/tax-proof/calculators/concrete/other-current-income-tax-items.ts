import type {TDTXAmountKey} from '../../../../input/data.interfaces.ts';
import {Sum} from '../../../../std/operations.ts';
import {
	type AFilter,
	AndFilter, GetAllFilter,
	GetNoneFilter,
	ObjectEqualFilter, ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {
	EBasket,
	type EDTXContributionLevel,
	EDTXCoreNonCore,
	EDTXStep,
	ETypeOfDifference
} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperator } from '../tax-proof-operator.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';


class OtherCurrentIncomeTaxItemsCalculator implements IUsualTaxProofOperator {
	private _commonFilter: AFilter<TDTXData>;
	private _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
		'Local': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.LOCAL_TO_TAX_STANDARD_RATE),
		'Reporting': new GetNoneFilter<TDTXData>(),
		'Separate': new AndFilter([
			new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
			new ObjectInFilter<TDTXData>('dtx_sub_account', [
				'variation of reserves for tax contingencies (utp)',
				'top up tax (pillar ii)'
			])
		]),
		'Contribution': new AndFilter([
			new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE]),
			new ObjectInFilter<TDTXData>('dtx_sub_account', [
				'variation of reserves for tax contingencies (utp)',
				'top up tax (pillar ii)'
			])
		])
	}

	constructor(private _subAccount?: string) {
		this._commonFilter = new AndFilter<TDTXData>([
			new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'other current income tax items'),
			!this._subAccount ? new GetAllFilter() : new ObjectEqualFilter<TDTXData>('dtx_sub_account', this._subAccount),
			new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
			new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.OTHER_CURRENT_INCOME_TAX_ITEMS)
		]);
	}

	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber {
		const baseKey: TDTXAmountKey = this._getIncomeBaseKey(coreNonCore);
		const taxKey: TDTXAmountKey = this._getIncomeTaxKey(coreNonCore);
		const filteredLines = this._filterLines(lines, contributionLevel);
		const sumBase = Sum.operate(...filteredLines.map(line => line[baseKey]));
		const sumTax = Sum.operate(...filteredLines.map(line => line[taxKey]));
		return Sum.operate(sumBase, sumTax);
	}

	private _getIncomeBaseKey(coreNonCore: EDTXCoreNonCore) {
		return coreNonCore === EDTXCoreNonCore.Core ? 'dtx_income_core_base' : 'dtx_income_non_core_base';
	}

	private _getIncomeTaxKey(coreNonCore: EDTXCoreNonCore) {
		return coreNonCore === EDTXCoreNonCore.Core ? 'dtx_income_core_tax' : 'dtx_income_non_core_tax';
	}

	private _filterLines(lines: TDTXData[], contributionLevel: EDTXContributionLevel) {
		return lines.filter(line => this._commonFilter.evaluate(line) && this._contributionFilters[contributionLevel].evaluate(line));
	}
}

export const otherCurrentIncomeTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator();

export const otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('effect of tax group income tax');
export const otherCurrentIncomeTaxItemsEffectOfTaxGroupTaxCreditCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('effect of tax group tax credit');
export const otherCurrentIncomeTaxItemsPermanentEstablishmentBranchTaxationCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('permanent establishment branch taxation');
export const otherCurrentIncomeTaxItemsPriorYearAdjustmentsCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('prior year adjustments');
export const otherCurrentIncomeTaxItemsOtherCurrentTaxItemsCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('other current tax items');
export const otherCurrentIncomeTaxItemsTaxComputationAdjustmentsCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('tax computation adjustments');
export const otherCurrentIncomeTaxItemsTaxCreditsCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('tax credits');
export const otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('variation of reserves for tax contingencies (utp)');
export const otherCurrentIncomeTaxItemsTaxReassessmentCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('tax reassessment');
export const otherCurrentIncomeTaxItemsWithholdingTaxesOnRoyaltiesCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('withholding taxes on royalties');
export const otherCurrentIncomeTaxItemsWithholdingTaxesOnInterestCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('withholding taxes on interest');
export const otherCurrentIncomeTaxItemsWithholdingTaxesOnReceivedDividendsCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('withholding taxes on received dividends');
export const otherCurrentIncomeTaxItemsWithholdingTaxesOtherCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('withholding taxes - other');
export const otherCurrentIncomeTaxItemsAdjustmentOfCurrentIncomeTaxFromDiscontinuedActivitiesCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('adjustment of current income tax from discontinued activities');
export const otherCurrentIncomeTaxItemsDomesticTopUpTaxCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('domestic top up tax (pillar ii)');
export const otherCurrentIncomeTaxItemsTopUpTaxCalculator =
	new OtherCurrentIncomeTaxItemsCalculator('top up tax (pillar ii)');

export const otherCurrentIncomeTaxItemsArmsLengthAdjustmentCalculator = new OtherCurrentIncomeTaxItemsCalculator('arm\'s length adjustment');
export const otherCurrentIncomeTaxItemsCapitalTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator('capital tax');
export const otherCurrentIncomeTaxItemsCurrentTaxChargeForeignCorporationCalculator = new OtherCurrentIncomeTaxItemsCalculator('current tax charge - foreign corporation');
export const otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket1Calculator = new OtherCurrentIncomeTaxItemsCalculator('current tax true up for separate basket 1');
export const otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket2Calculator = new OtherCurrentIncomeTaxItemsCalculator('current tax true up for separate basket 2');
export const otherCurrentIncomeTaxItemsCvaeCalculator = new OtherCurrentIncomeTaxItemsCalculator('cvae');
export const otherCurrentIncomeTaxItemsDividendTaxationOtherThanWithholdingTaxesCalculator = new OtherCurrentIncomeTaxItemsCalculator('dividend taxation other than withholding taxes');
export const otherCurrentIncomeTaxItemsEffectOfTaxGroupCalculator = new OtherCurrentIncomeTaxItemsCalculator('effect of tax group');
export const otherCurrentIncomeTaxItemsEnergyLevyCalculator = new OtherCurrentIncomeTaxItemsCalculator('energy levy');
export const otherCurrentIncomeTaxItemsIncomeTaxesAtReducedRatesCalculator = new OtherCurrentIncomeTaxItemsCalculator('income taxes at reduced rates');
export const otherCurrentIncomeTaxItemsOtherPriorYearPaymentsCalculator = new OtherCurrentIncomeTaxItemsCalculator('other prior year payments');
export const otherCurrentIncomeTaxItemsOtherPriorYearRefundsCalculator = new OtherCurrentIncomeTaxItemsCalculator('other prior year refunds');
export const otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator('qualifying domestic minimum top up tax');
export const otherCurrentIncomeTaxItemsTaxRefundsInCashCalculator = new OtherCurrentIncomeTaxItemsCalculator('tax refunds in cash');
export const otherCurrentIncomeTaxItemsTopUpTax2Calculator = new OtherCurrentIncomeTaxItemsCalculator('top up tax (pillar 2)');
export const otherCurrentIncomeTaxItemsUncertainTaxPositionCalculator = new OtherCurrentIncomeTaxItemsCalculator('uncertain tax position');
export const otherCurrentIncomeTaxItemsWealthTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator('wealth Tax (current year)');
export const otherCurrentIncomeTaxItemsWithholdingTaxesDividendsCalculator = new OtherCurrentIncomeTaxItemsCalculator('withholding taxes dividends');
export const otherCurrentIncomeTaxItemsWithholdingTaxesOtherRevenuesCalculator = new OtherCurrentIncomeTaxItemsCalculator('withholding taxes other revenues');
export const otherCurrentIncomeTaxItemsWithholdingOnDividendsCalculator = new OtherCurrentIncomeTaxItemsCalculator('withholding on dividends');
export const otherCurrentIncomeTaxItemsWithholdingTaxOtherTransactionsCalculator = new OtherCurrentIncomeTaxItemsCalculator('withholding tax (other transactions)');
export const otherCurrentIncomeTaxItemsDividendTaxationCalculator = new OtherCurrentIncomeTaxItemsCalculator('dividend taxation');
export const otherCurrentIncomeTaxItemsTaxationEffectsOfExcludedGlCalculator = new OtherCurrentIncomeTaxItemsCalculator('taxation effects of excluded g/l');
export const otherCurrentIncomeTaxItemsOtherTaxesClassifiedAsIncomeTaxesCalculator = new OtherCurrentIncomeTaxItemsCalculator('other taxes classified as income taxes (cvae, irap, beat, …)');
export const otherCurrentIncomeTaxItemsStateTaxesCalculator = new OtherCurrentIncomeTaxItemsCalculator('state taxes');
export const otherCurrentIncomeTaxItemsIncomeTaxesAtDifferentRateCalculator = new OtherCurrentIncomeTaxItemsCalculator('income taxes at different rate');
export const otherCurrentIncomeTaxItemsOtherTaxBenefitsOrReceivablesCalculator = new OtherCurrentIncomeTaxItemsCalculator('other tax benefits or receivables');
export const otherCurrentIncomeTaxItemsTaxContingenciesReservesCalculator = new OtherCurrentIncomeTaxItemsCalculator('tax contingencies reserves (ias12, fin48, …)');
export const otherCurrentIncomeTaxItemsPaymentsExpensesInConsiderationOfTaxContingenciesCalculator = new OtherCurrentIncomeTaxItemsCalculator('payments expenses in consideration of tax contingencies');
export const otherCurrentIncomeTaxItemsPriorYearCurrentIncomeTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator('prior year current income tax');
export const otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTax2Calculator = new OtherCurrentIncomeTaxItemsCalculator('qualifying domestic minimum top up tax (pillar 2)');
export const otherCurrentIncomeTaxItemsTaxGroupEffectsCalculator = new OtherCurrentIncomeTaxItemsCalculator('tax group effects');
export const otherCurrentIncomeTaxItemsCfcTaxationCalculator = new OtherCurrentIncomeTaxItemsCalculator('cfc taxation');
export const otherCurrentIncomeTaxItemsDeemedDistributionTaxCalculator = new OtherCurrentIncomeTaxItemsCalculator('deemed distribution tax');
export const otherCurrentIncomeTaxItemsNonQualifyingRefundableTaxCreditsCalculator = new OtherCurrentIncomeTaxItemsCalculator('non qualifying refundable tax credits');
export const otherCurrentIncomeTaxItemsQualifyingRefundableTaxCreditsCalculator = new OtherCurrentIncomeTaxItemsCalculator('qualifying refundable tax credits');
export const otherCurrentIncomeTaxItemsOthersForTaxProofCalculator = new OtherCurrentIncomeTaxItemsCalculator('others for tax proof');
export const otherCurrentIncomeTaxItemsIncomeTaxMedicalPremiumsCalculator = new OtherCurrentIncomeTaxItemsCalculator('income tax - medical premiums');
export const otherCurrentIncomeTaxItemsOtherTaxAdjustmentCalculator = new OtherCurrentIncomeTaxItemsCalculator('other tax adjustment');