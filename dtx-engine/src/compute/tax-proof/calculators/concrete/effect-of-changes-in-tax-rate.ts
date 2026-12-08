import {ObjectEqualFilter, ObjectInFilter} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EDTXCoreNonCore, EDTXStep, ETypeOfDifference} from '../../../../std/dtx-enums.ts';
import {changeInTaxRatePnlCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter = new ObjectInFilter<TDTXData>('dtx_type_of_difference', [
	ETypeOfDifference.TEMPORARY_DIFFERENCES,
	ETypeOfDifference.TAX_LOSSES_AND_TAX_CREDITS,
	ETypeOfDifference.UNRECOGNIZED_DTA,
	ETypeOfDifference.DIRECT_DEFERRED_TAX_ADJUSTMENTS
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

export const effectOfChangesInTaxRateCalculator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(
	_commonFilter, _contributionFilters, changeInTaxRatePnlCallback.bind(this, EDTXCoreNonCore.Core), changeInTaxRatePnlCallback.bind(this, EDTXCoreNonCore.NonCore)
);
