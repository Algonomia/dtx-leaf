import {
	AndFilter,
	GetNoneFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EBasket, EDTXStep, ETypeOfDifference} from '../../../../std/dtx-enums.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';
import {usualSumCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';

const _commonFilter = new AndFilter<TDTXData>([
	new ObjectInFilter<TDTXData>('dtx_type_of_difference', [
		ETypeOfDifference.TEMPORARY_DIFFERENCES,
		ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS,
		ETypeOfDifference.UNRECOGNIZED_DTA,
		ETypeOfDifference.DIRECT_DEFERRED_TAX_ADJUSTMENTS
	]),
	new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.OTHER_RATE)
]);
const _contributionFilters = {
	Local: new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.LOCAL_TO_TAX_OTHER_RATE, EDTXStep.TAX_LOSSES_AND_TAX_CREDITS]),
	Reporting: new GetNoneFilter<TDTXData>(),
	Separate: new GetNoneFilter<TDTXData>(),
	Contribution: new GetNoneFilter<TDTXData>()
};
const _coreCallback = usualSumCallback.bind(this, ['dtx_income_core_tax'], ['dtx_income_core_base']);
const _nonCoreCallback = usualSumCallback.bind(this, ['dtx_income_non_core_tax'], ['dtx_income_non_core_base']);

export const otherRateDeferredCalculator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback
);
