import {
	AndFilter,
	ObjectEqualFilter,
	ObjectInFilter, OrFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EDTXStep, ETypeOfDifference} from '../../../../std/dtx-enums.ts';
import {usualDiffCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter = new OrFilter<TDTXData>([
	new ObjectInFilter<TDTXData>('dtx_type_of_difference', [
		ETypeOfDifference.TEMPORARY_DIFFERENCES,
		ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS,
		ETypeOfDifference.UNRECOGNIZED_DTA,
		ETypeOfDifference.DIRECT_DEFERRED_TAX_ADJUSTMENTS
	]),
	new AndFilter<TDTXData>([
		new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES),
		new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'deferred taxes')
	])
]);

const _contributionFilters = {
	Local: new ObjectInFilter<TDTXData>('dtx_step', [
		EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
		EDTXStep.TAX_LOSSES_AND_TAX_CREDITS,
		EDTXStep.LOCAL_TO_TAX_OTHER_RATE
	]),
	Reporting: new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
	Separate: new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
	Contribution: new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE])
};
const _coreCallback = usualDiffCallback.bind(
	this, ['dtx_true_up_pnl_core_tax'], [], ['dtx_final_values_core_base'], ['dtx_prior_year_income_core_base']
);
const _nonCoreCallback = usualDiffCallback.bind(
	this, ['dtx_true_up_pnl_non_core_tax'], [], ['dtx_final_values_non_core_base'], ['dtx_prior_year_income_non_core_base']
);

export const priorYearAdjustmentDeferredCalculator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback
);

