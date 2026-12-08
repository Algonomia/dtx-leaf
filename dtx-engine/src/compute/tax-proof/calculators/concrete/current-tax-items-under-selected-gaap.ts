import {Sum} from '../../../../std/operations.ts';
import {
	AndFilter,
	GetAllFilter,
	GetNoneFilter,
	ObjectEqualFilter,
	OrFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import type {EDTXContributionLevel, EDTXCoreNonCore} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperatorWithCIT } from '../tax-proof-operator.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import {batchCitDiffCallback, batchSumCallback} from '../callbacks.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';

import type { TDTXTaxComputationLine } from '../../../tax-computation/interface.ts';

const _commonFilter = new GetNoneFilter<TDTXData>();
const _contributionFilters = {
	Local: new AndFilter([
		new ObjectEqualFilter<TDTXData>('dtx_level_1', 'current tax charge'),
		new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'other current income tax items')
	]),
	Reporting: new AndFilter([
		new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'current income tax'),
		new ObjectEqualFilter<TDTXData>('dtx_step', 'reporting to local')
	]),
	Separate: new AndFilter([
		new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'current income tax'),
		new OrFilter<TDTXData>([
			new ObjectEqualFilter<TDTXData>('dtx_step', 'separate to reporting'),
			new ObjectEqualFilter<TDTXData>('dtx_step', 'reporting to separate')
		])
	]),
	Contribution: new AndFilter([
		new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'current income tax'),
		new OrFilter<TDTXData>([
			new ObjectEqualFilter<TDTXData>('dtx_step', 'separate to contribution'),
			new ObjectEqualFilter<TDTXData>('dtx_step', 'contribution to separate')
		])
	]),
};

const _coreCallback = batchSumCallback.bind(this, ['dtx_income_core_tax', 'dtx_opening_correction_pnl_tax', 'dtx_income_core_base', 'dtx_opening_correction_pnl_base']);
const _nonCoreCallback = batchSumCallback.bind(this, ['dtx_income_non_core_tax', 'dtx_income_non_core_base']);

const _fromInputOperator = new TaxProofOperatorWrapper<TDTXData>(
	_commonFilter, _contributionFilters, _coreCallback, _nonCoreCallback
);

const _citCommonFilter = new GetAllFilter<TDTXTaxComputationLine>();
const _citContributionFilters = {
	Local: new GetAllFilter<TDTXTaxComputationLine>(),
	Reporting: new GetNoneFilter<TDTXTaxComputationLine>(),
	Separate: new GetNoneFilter<TDTXTaxComputationLine>(),
	Contribution: new GetNoneFilter<TDTXTaxComputationLine>(),
};
const _citPartCoreCallback = batchCitDiffCallback.bind(
	this, ['computed_current_cit_income_core', 'computed_current_cit_final_values_core'], ['computed_current_cit_prior_year_income_core']
);
const _citPartNonCoreCallback = batchCitDiffCallback.bind(
	this, ['computed_current_cit_income_non_core', 'computed_current_cit_final_values_non_core'], ['computed_current_cit_prior_year_income_non_core']
);
const _fromCitOperator = new TaxProofOperatorWrapper<TDTXTaxComputationLine>(
	_citCommonFilter, _citContributionFilters, _citPartCoreCallback, _citPartNonCoreCallback
);

export const currentTaxItemsUnderSelectedGaapCalculator: IUsualTaxProofOperatorWithCIT = {
	execute(
		lines: TDTXData[],
		taxComputationLines: TDTXTaxComputationLine[],
		contributionLevel: EDTXContributionLevel,
		coreNonCore: EDTXCoreNonCore
	): TFinNumber {
		return Sum.operate(
			_fromInputOperator.execute(lines, contributionLevel, coreNonCore),
			_fromCitOperator.execute(taxComputationLines, contributionLevel, coreNonCore),
		);
	}
}
