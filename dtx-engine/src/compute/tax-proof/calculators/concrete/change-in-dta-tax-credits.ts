import {
	GetNoneFilter,
	ObjectEqualFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EDTXStep} from '../../../../std/dtx-enums.ts';
import {usualSumCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter = new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'tax credits');
const _contributionFilters = {
	Local: new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.TAX_LOSSES_AND_TAX_CREDITS),
	Reporting: new GetNoneFilter<TDTXData>(),
	Separate: new GetNoneFilter<TDTXData>(),
	Contribution: new GetNoneFilter<TDTXData>()
};
const _coreCallback = usualSumCallback.bind(this, ['dtx_income_core_tax'], ['dtx_income_core_base']);
const _nonCoreCallback = usualSumCallback.bind(this, ['dtx_income_non_core_tax'], ['dtx_income_non_core_base']);

export const changeInDtaTaxCreditCalculator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback
);
