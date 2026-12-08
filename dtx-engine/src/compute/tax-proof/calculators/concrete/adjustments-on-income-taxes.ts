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
import {Opposite} from '@algonomia/ts-shared';

class AdjustmentsOnIncomeTaxesCalculator implements IUsualTaxProofOperator {
	private _commonFilter: AFilter<TDTXData>;
	private _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
		'Local': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.LOCAL_TO_TAX_STANDARD_RATE),
		'Reporting': new GetNoneFilter<TDTXData>(),
		'Separate': new AndFilter([
			new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
			new ObjectEqualFilter<TDTXData>('dtx_sub_account', 'variation of reserves for tax contingencies (utp)')
		]),
		'Contribution': new AndFilter([
			new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE]),
			new ObjectEqualFilter<TDTXData>('dtx_sub_account', 'variation of reserves for tax contingencies (utp)')
		])
	}

	constructor(private _subAccount?: string) {
		this._commonFilter = new AndFilter<TDTXData>([
			!this._subAccount ? new GetAllFilter() : new ObjectEqualFilter<TDTXData>('dtx_sub_account', this._subAccount),
			new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
			new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES)
		]);
	}

	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber {
		const baseKey: TDTXAmountKey = this._getIncomeBaseKey(coreNonCore);
		const taxKey: TDTXAmountKey = this._getIncomeTaxKey(coreNonCore);
		const filteredLines = this._filterLines(lines, contributionLevel);
		const sumBase = Sum.operate(...filteredLines.map(line => line[baseKey]));
		const sumTax = Sum.operate(...filteredLines.map(line => line[taxKey]));
		return Opposite.operate(
			Sum.operate(sumBase, sumTax)
		);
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

export const adjustmentsOnIncomeTaxesCalculator =
	new AdjustmentsOnIncomeTaxesCalculator();
export const adjustmentsOnIncomeTaxesAnticipatedTaxationOfDividendsCalculator =
	new AdjustmentsOnIncomeTaxesCalculator('anticipated taxation of dividends');
export const adjustmentsOnIncomeTaxesOtherDeferredTaxAdjustmentsCalculator =
	new AdjustmentsOnIncomeTaxesCalculator('other deferred tax adjustments');
export const adjustmentsOnIncomeTaxesLevelRelatedIncomeTaxContingenciesIas12Calculator =
	new AdjustmentsOnIncomeTaxesCalculator('level related income tax contingencies (ias 12)');
export const adjustmentsOnIncomeTaxesOtherCurrentTaxAdjustmentsCalculator =
	new AdjustmentsOnIncomeTaxesCalculator('other current tax adjustments');
