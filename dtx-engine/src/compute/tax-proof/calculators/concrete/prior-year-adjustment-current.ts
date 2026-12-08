import {Sum} from '../../../../std/operations.ts';
import {
	AndFilter, GetAllFilter,
	GetNoneFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EBasket, type EDTXContributionLevel, type EDTXCoreNonCore, EDTXStep, ETypeOfDifference} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperatorWithRulesAndCIT } from '../tax-proof-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';
import type { TDTXTaxComputationLine } from '../../../tax-computation/interface.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {batchCitDiffCallback, usualDiffCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';


const _contributionFilters = {
	Local: new ObjectInFilter<TDTXData>('dtx_step', [
		EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
		EDTXStep.TAX_LOSSES_AND_TAX_CREDITS,
		EDTXStep.LOCAL_TO_TAX_OTHER_RATE
	]),
	Reporting: new GetNoneFilter<TDTXData>(),
	Separate: new AndFilter([
		new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
		new ObjectEqualFilter<TDTXData>('dtx_sub_account', 'variation of reserves for tax contingencies (utp)')
	]),
	Contribution: new AndFilter([
		new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE]),
		new ObjectEqualFilter<TDTXData>('dtx_sub_account', 'variation of reserves for tax contingencies (utp)')
	])
};

const _citContributionFilters = {
	Local: new GetAllFilter<TDTXTaxComputationLine>(),
	Reporting: new GetNoneFilter<TDTXTaxComputationLine>(),
	Separate: new GetNoneFilter<TDTXTaxComputationLine>(),
	Contribution: new GetNoneFilter<TDTXTaxComputationLine>()
};

const _citPartCommonFilter = new ObjectEqualFilter<TDTXTaxComputationLine>('computed_cit_rate_basket', EBasket.STANDARD);
const _citPartCoreCallback = batchCitDiffCallback.bind(
	this, ['computed_current_cit_final_values_core'], ['computed_current_cit_prior_year_income_core']
);
const _citPartNonCoreCallback = batchCitDiffCallback.bind(
	this, ['computed_current_cit_final_values_non_core'], ['computed_current_cit_prior_year_income_non_core']
);
const _fromCitPart = new TaxProofOperatorWrapper<TDTXTaxComputationLine>(
	_citPartCommonFilter, _citContributionFilters, _citPartCoreCallback, _citPartNonCoreCallback
);

const _inputPartCommonFilter = new AndFilter([
	new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.OTHER_CURRENT_INCOME_TAX_ITEMS),
	new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD)
]);
const _inputPartCoreCallback = usualDiffCallback.bind(
	this, ['dtx_true_up_pnl_core_tax'], [], ['dtx_final_values_core_base'], ['dtx_prior_year_income_core_base']
);
const _inputPartNonCoreCallback = usualDiffCallback.bind(
	this, ['dtx_true_up_pnl_non_core_tax'], [], ['dtx_final_values_non_core_base'], ['dtx_prior_year_income_non_core_base']
);
const _fromInputPart = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_inputPartCommonFilter, _contributionFilters, _inputPartCoreCallback, _inputPartNonCoreCallback
);

export const priorYearAdjustmentCurrentCalculator: IUsualTaxProofOperatorWithRulesAndCIT = {
	execute(lines: TDTXData[], taxComputationLines: TDTXTaxComputationLine[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, ruleMatcher: DTXDataRuleMatcher): TFinNumber {
		return Sum.operate(
			_fromCitPart.execute(taxComputationLines, contributionLevel, coreNonCore),
			_fromInputPart.execute(lines, contributionLevel, coreNonCore, ruleMatcher)
		);
	}
}
