import {
	AndFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EBasket, EDTXStep} from '../../../../std/dtx-enums.ts';
import {usualSumCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter = new AndFilter<TDTXData>([
	new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'uncertain tax position deferred tax adjustments'),
	new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
]);
const _contributionFilters = {
	Local: new ObjectInFilter<TDTXData>('dtx_step', [
		EDTXStep.LOCAL_TO_TAX_STANDARD_RATE,
		EDTXStep.TAX_LOSSES_AND_TAX_CREDITS
	]),
	Reporting: new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
	Separate: new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
	Contribution: new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE])
};
const _coreCallback = usualSumCallback.bind(this, ['dtx_income_core_tax'], ['dtx_income_core_base']);
const _nonCoreCallback = usualSumCallback.bind(this, ['dtx_income_non_core_tax'], ['dtx_income_non_core_base']);

export const uncertainTaxPositionDeferredTaxesCalculator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback
);
