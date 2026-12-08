import {
	GetAllFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import {type EDTXContributionLevel, type EDTXCoreNonCore, EDTXStep} from '../../../../std/dtx-enums.ts';
import {batchDtSumCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type { IUsualTaxProofWithDTReportOperator } from '../tax-proof-operator.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {Opposite} from '@algonomia/ts-shared';
import type { TDTXDeferredTaxReportLine } from '../../../deferred-tax/interface.ts';

const _commonFilter = new GetAllFilter<TDTXDeferredTaxReportLine>();
const _contributionFilters = {
	Local: new ObjectInFilter<TDTXDeferredTaxReportLine>('dtx_step',
		[EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, EDTXStep.LOCAL_TO_TAX_OTHER_RATE, EDTXStep.TAX_LOSSES_AND_TAX_CREDITS]
	),
	Reporting: new ObjectEqualFilter<TDTXDeferredTaxReportLine>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
	Separate: new ObjectEqualFilter<TDTXDeferredTaxReportLine>('dtx_step', EDTXStep.SEPARATE_TO_REPORTING),
	Contribution: new ObjectEqualFilter<TDTXDeferredTaxReportLine>('dtx_step', EDTXStep.CONTRIBUTION_TO_SEPARATE)
};

const _coreCallback = batchDtSumCallback.bind(
	this, [
		'income_input_core', 'opening_correction_pnl', 'change_in_tax_rate_pnl_only_for_tax', 'true_up_pnl_core'
	]
);
const _nonCoreCallback = batchDtSumCallback.bind(
	this, [
		'income_input_non_core', 'true_up_pnl_non_core'
	]
);

const addOperator = new TaxProofOperatorWrapper<TDTXDeferredTaxReportLine>(_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback);

export const deferredTaxesUnderSelectedGaapCalculator: IUsualTaxProofWithDTReportOperator = {
	execute(dtReportLines: TDTXDeferredTaxReportLine[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber {
		return Opposite.operate(
			addOperator.execute(dtReportLines, contributionLevel, coreNonCore),
		);
	}
}
