import type {TDTXAmountKey} from '../../../../input/data.interfaces.ts';
import {Sum} from '../../../../std/operations.ts';
import {
	type AFilter,
	AndFilter, GetAllFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {
	EBasket,
	type EDTXContributionLevel,
	EDTXCoreNonCore,
	EDTXSign,
	EDTXStep,
	ETypeOfDifference
} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperatorWithRefRate } from '../tax-proof-operator.ts';
import type { TFinNumber, TRate } from '../../../../std/std-types.ts';
import {Multiply} from '@algonomia/ts-shared';

class PermanentDifferenceCalculator implements IUsualTaxProofOperatorWithRefRate {
	private _commonFilter: AFilter<TDTXData>;
	private _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
		'Local': new ObjectInFilter<TDTXData>('dtx_step', [
			EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, EDTXStep.LOCAL_TO_TAX_OTHER_RATE
		]),
		'Reporting': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
		'Separate': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
		'Contribution': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE])
	}

	constructor(private _primaryAccount?: string, private _subAccount?: string) {
		this._commonFilter = new AndFilter<TDTXData>([
			(!this._primaryAccount ? new GetAllFilter<TDTXData>() : new ObjectEqualFilter<TDTXData>('dtx_primary_account', this._primaryAccount)),
			(!this._subAccount ? new GetAllFilter<TDTXData>() : new ObjectEqualFilter<TDTXData>('dtx_sub_account', this._subAccount)),
			new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
			new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.PERMANENT_DIFFERENCES)
		]);
	}

	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, localRate: TRate): TFinNumber {
		const key: TDTXAmountKey = this._getIncomeKey(coreNonCore);
		const filteredLines = this._filterLines(lines, contributionLevel);
		const sum = Sum.operate(
			...filteredLines.map(line => Multiply.operate(this._sign(line), line[key]))
		)
		return Multiply.operate(-Number(localRate), sum);
	}

	private _sign(line: TDTXData) {
		if (line.dtx_sign === EDTXSign.Negative) {
			return -1;
		}
		return 1;
	}

	private _getIncomeKey(coreNonCore: EDTXCoreNonCore) {
		return coreNonCore === EDTXCoreNonCore.Core ? 'dtx_income_core_base' : 'dtx_income_non_core_base';
	}

	private _filterLines(lines: TDTXData[], contributionLevel: EDTXContributionLevel) {
		return lines.filter(line => this._commonFilter.evaluate(line) && this._contributionFilters[contributionLevel].evaluate(line));
	}
}

export const permanentDifferencesCalculator = new PermanentDifferenceCalculator();

export const permanentDifferencesPrimaryEmployeesCalculator = new PermanentDifferenceCalculator('employees');
export const permanentDifferencesPrimaryIntangibleAndTangibleAssetsCalculator = new PermanentDifferenceCalculator('intangible and tangible assets');
export const permanentDifferencesPrimaryNonDeductibleTaxesCalculator = new PermanentDifferenceCalculator('non deductible taxes');
export const permanentDifferencesPrimaryOtherPermanentDifferencesCalculator = new PermanentDifferenceCalculator('other permanent differences');
export const permanentDifferencesPrimaryPermanentFinancialItemsCalculator = new PermanentDifferenceCalculator('permanent financial items');
export const permanentDifferencesPrimaryReclassificationAccountingOrTaxCalculator = new PermanentDifferenceCalculator('reclassification accounting or tax');
export const permanentDifferencesPrimaryOtherTemporaryDifferencesCalculator = new PermanentDifferenceCalculator('other temporary differences');

export const permanentDifferencesPrimaryDividendesCalculator = new PermanentDifferenceCalculator('dividendes');
export const permanentDifferencesPrimaryFinesAndPenaltiesCalculator = new PermanentDifferenceCalculator('fines and penalties');
export const permanentDifferencesPrimaryRealizedGainsOrLossesOnEquityInvestmentCalculator = new PermanentDifferenceCalculator('realized gains or losses on equity investment');
export const permanentDifferencesPrimaryFinancialExpensesCalculator = new PermanentDifferenceCalculator('financial expenses');
export const permanentDifferencesPrimaryFlowThroughEntityTransferToParentsCalculator = new PermanentDifferenceCalculator('flow through entity_transfer_to_parent');
export const permanentDifferencesPrimaryParentPickUpOfRevenueInFlowThroughEntityCalculator = new PermanentDifferenceCalculator('parent pick up of revenue in flow through entity');
export const permanentDifferencesPrimaryTaxCreditsCalculator = new PermanentDifferenceCalculator('tax credits');
export const permanentDifferencesPrimaryCvaeFranceOnlyCalculator = new PermanentDifferenceCalculator('cvae france only');
export const permanentDifferencesPrimaryImpairmentChargeReversalForWhichNoTaxReliefIsAvailableCalculator = new PermanentDifferenceCalculator('impairment charge/reversal for which no tax relief is available');
export const permanentDifferencesPrimaryIncomeTaxedAtReducedRateCalculator = new PermanentDifferenceCalculator('income taxed at reduced rate');

export const permanentDifferencesRAndDTaxCreditCalculator = new PermanentDifferenceCalculator('reclassification accounting or tax', 'r&d tax credit (in coi, to reclass)');
export const permanentDifferencesProvisionOnRAndDTaxCreditCalculator  = new PermanentDifferenceCalculator('reclassification accounting or tax', 'provision on r&d tax credit (in coi, to reclass)');
export const permanentDifferencesOtherReclassificationCalculator = new PermanentDifferenceCalculator('reclassification accounting or tax', 'other reclassification');
export const permanentDifferencesNonDeductibleGoodwillAmortizationCalculator = new PermanentDifferenceCalculator('intangible and tangible assets', 'non deductible goodwill amortization');
export const permanentDifferencesOtherIntangibleAndTangibleAssetsCalculator = new PermanentDifferenceCalculator('intangible and tangible assets', 'other intangible & tangible assets');
export const permanentDifferencesLtiShareBasedPaymentIfrs2Calculator = new PermanentDifferenceCalculator('employees', 'lti / share based payment - ifrs 2');
export const permanentDifferencesCarsExpensesCalculator = new PermanentDifferenceCalculator('employees', 'cars expenses (limitation of depreciation, tax, fuel…)');
export const permanentDifferencesMealsAndEntertainmentCalculator = new PermanentDifferenceCalculator('employees', 'meals and entertainment');
export const permanentDifferencesPharmaceuticalTaxesCalculator = new PermanentDifferenceCalculator('non deductible taxes', 'pharmaceutical taxes');
export const permanentDifferencesOtherTaxesCalculator = new PermanentDifferenceCalculator('non deductible taxes', 'other taxes');
export const permanentDifferencesTaxIncentivesCalculator = new PermanentDifferenceCalculator('other permanent differences', 'tax incentives (free trade zone, subsidies…)');
export const permanentDifferencesSponsorshipExpensesCalculator = new PermanentDifferenceCalculator('other permanent differences', 'sponsorship expenses');
export const permanentDifferencesTaxableResultAtReducedRateCalculator = new PermanentDifferenceCalculator('other permanent differences', 'taxable result at reduced rate (eg. ip box regime)');
export const permanentDifferencesFinesAndPenaltiesCalculator = new PermanentDifferenceCalculator('other permanent differences', 'fines_and_penalties');
export const permanentDifferencesOtherPermanentDifferencesCalculator = new PermanentDifferenceCalculator('other permanent differences', 'other permanent differences');
export const permanentDifferencesNonDeductibleTaxReservesCalculator = new PermanentDifferenceCalculator('other permanent differences', 'non deductible tax reserves');
export const permanentDifferencesPermanentEstablishmentBranchResultCalculator = new PermanentDifferenceCalculator('other permanent differences', 'permanent establishment/ branch result');
export const permanentDifferencesConsoEntriesOnlyCalculator = new PermanentDifferenceCalculator('other permanent differences', 'conso entries only');
export const permanentDifferencesDividendsReceivedCalculator = new PermanentDifferenceCalculator('permanent financial items', 'dividends received (100%)');
export const permanentDifferencesTaxablePortionOfDividendsCalculator = new PermanentDifferenceCalculator('permanent financial items', 'taxable portion of dividends');
export const permanentDifferencesNonDeductibleFinancialInterestsPermCalculator = new PermanentDifferenceCalculator('permanent financial items', 'non deductible financial interests - perm.');
export const permanentDifferencesImpairmentOfSharesCalculator = new PermanentDifferenceCalculator('permanent financial items', 'impairment of shares');
export const permanentDifferencesGainOrLossOnSharesDisposalCalculator = new PermanentDifferenceCalculator('permanent financial items', 'gain or loss on shares disposal');
export const permanentDifferencesNonTaxableCapitalGainsOnParticipationSharesCalculator = new PermanentDifferenceCalculator('permanent financial items', 'non taxable capital gains on participation shares');
export const permanentDifferencesFlowThroughEntityTransferToParentCalculator = new PermanentDifferenceCalculator('permanent financial items', 'flow through entity transfer to parent');
export const permanentDifferencesOtherFinancialItemsCalculator = new PermanentDifferenceCalculator('permanent financial items', 'other financial items');
export const permanentDifferencesRebatesClawbackSpendingReviewCalculator = new PermanentDifferenceCalculator('other temporary differences', 'rebates / clawback / spending review…');

// Dividend received
export const permanentDifferencesPrimaryDividendReceivedCalculator = new PermanentDifferenceCalculator('dividend received');
export const permanentDifferencesDrDividendReceivedCalculator = new PermanentDifferenceCalculator('dividend received', 'dividend received');
export const permanentDifferencesDrDividendReceivedTaxablePortionCalculator = new PermanentDifferenceCalculator('dividend received', 'dividend received taxable portion');

// Equity investments and securities
export const permanentDifferencesPrimaryEquityInvestmentsAndSecuritiesCalculator = new PermanentDifferenceCalculator('equity investments and securities');
export const permanentDifferencesEliminationOfEquityInvestmentsCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'elimination of equity investments');
export const permanentDifferencesOwnSharesTaxableGainOrLossCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'own shares - taxable gain or loss');
export const permanentDifferencesOtherCapitalGainsAndLossesOnSecuritiesCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'other capital gains and losses on securities');
export const permanentDifferencesOtherCapitalGainsAndLossesOnEquityInvestmentsCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'other capital gains and losses on equity investments');
export const permanentDifferencesImpairmentOnSecuritiesCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'impairment on securities');
export const permanentDifferencesEliminationOfSecuritiesImpairmentCalculator = new PermanentDifferenceCalculator('equity investments and securities', 'elimination of securities impairment');

// Non Deductible expenses and non taxable income
export const permanentDifferencesPrimaryNonDeductibleExpensesAndNonTaxableIncomeCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income');
export const permanentDifferencesNdeEntertainmentExpensesCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'entertainment expenses');
export const permanentDifferencesNdeCharitableContributionsCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'charitable contributions');
export const permanentDifferencesNdeOtherNonDeductibleExpensesCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'other non-deductible expenses');
export const permanentDifferencesNdeOtherNonTaxableIncomeCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'other non-taxable income');
export const permanentDifferencesNdeProvisionForTaxRiskCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'provision for tax risk (not income taxes)');
export const permanentDifferencesNdePenaltiesCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'penalties');
export const permanentDifferencesNdeMealsAndEntertainmentCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'meals and entertainment');
export const permanentDifferencesNdeInterestIncomeCalculator = new PermanentDifferenceCalculator('non deductible expenses and non taxable income', 'interest income');

// Goodwill
export const permanentDifferencesPrimaryGoodwillCalculator = new PermanentDifferenceCalculator('goodwill');
export const permanentDifferencesGoodwillPpaCalculator = new PermanentDifferenceCalculator('goodwill', 'goodwill ppa');
export const permanentDifferencesGoodwillOtherAdjustmentsCalculator = new PermanentDifferenceCalculator('goodwill', 'goodwill other adjustments');

// Perm Flow through entity transfer to parent
export const permanentDifferencesPrimaryPermFlowThroughEntityTransferToParentCalculator = new PermanentDifferenceCalculator('perm flow through entity transfer to parent');
export const permanentDifferencesPermFlowThroughEntityTransferToParentSubCalculator = new PermanentDifferenceCalculator('perm flow through entity transfer to parent', 'perm flow through entity transfer to parent');

// Perm Parent pick up of revenue in Flow Through entity
export const permanentDifferencesPrimaryPermParentPickUpOfRevenueInFlowThroughEntityCalculator = new PermanentDifferenceCalculator('perm parent pick up of revenue in flow through entity');
export const permanentDifferencesPermParentPickUpOfRevenueInFlowThroughEntitySubCalculator = new PermanentDifferenceCalculator('perm parent pick up of revenue in flow through entity', 'perm parent pick up of revenue in flow through entity');

// Other non deductible expenses non taxable income
export const permanentDifferencesPrimaryOtherNonDeductibleExpensesNonTaxableIncomeCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income');
export const permanentDifferencesOndeOwnSharesCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'own shares');
export const permanentDifferencesOndeHybridBondCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'hybrid bond');
export const permanentDifferencesOndeReclassificationFromPlToEquityCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'reclassification from p&l to equity with current tax impact');
export const permanentDifferencesOndeOtherCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'other');
export const permanentDifferencesOndeFdiiCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'fdii');
export const permanentDifferencesOndeWithholdingGrossUpCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'witholding gross up');
export const permanentDifferencesOndeForeignTaxesCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'foreign taxes');
export const permanentDifferencesOndeRoyaltyAddbackCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'royalty addback');
export const permanentDifferencesOndeCompanyCarTaxesCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'company car taxes');
export const permanentDifferencesOndeGrantIncomeCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'grant income');
export const permanentDifferencesOndeInvestmentIncomeCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'investment income');
export const permanentDifferencesOndePensionsPaidCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'pensions paid');
export const permanentDifferencesOndeNonDeductibleDepreciationOnCompanyVehiclesCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'non-deductible depreciation on company vehicles');
export const permanentDifferencesOndeDonationsCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'donations');
export const permanentDifferencesOndeWithholdingCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'witholding');
export const permanentDifferencesOndeTaxProvisionCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'tax provision');
export const permanentDifferencesOndeOtherTaxesCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'other taxes');
export const permanentDifferencesOndeEsEducationSurchargeCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'es – education surcharge');
export const permanentDifferencesOndeLesLocalEducationSurchargeCalculator = new PermanentDifferenceCalculator('other non deductible expenses non taxable income', 'les – local education surcharge');
