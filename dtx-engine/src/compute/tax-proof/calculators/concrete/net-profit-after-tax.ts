import {Sum} from '../../../../std/operations.ts';
import {AndFilter, GetNoneFilter, ObjectEqualFilter} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EBasket, type EDTXContributionLevel, type EDTXCoreNonCore} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperatorWithRules } from '../tax-proof-operator.ts';
import {batchDiffCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {Opposite} from '@algonomia/ts-shared';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter = new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD);
const _contributionFiltersToAdd = {
	Local: new ObjectEqualFilter<TDTXData>('dtx_alternate_2', 'net equity under local gaap'),
	Reporting: new ObjectEqualFilter<TDTXData>('dtx_level_5', 'net equity from financial reporting'),
	Separate: new ObjectEqualFilter<TDTXData>('dtx_alternate_2', 'net equity under separate gaap'),
	Contribution: new ObjectEqualFilter<TDTXData>('dtx_level_4', 'net equity under group gaap')
};
const _contributionFiltersToSubstract = {
	Local: new GetNoneFilter<TDTXData>(),
	Reporting: new ObjectEqualFilter<TDTXData>('dtx_alternate_2', 'net equity under local gaap'),
	Separate: new ObjectEqualFilter<TDTXData>('dtx_level_5', 'net equity from financial reporting'),
	Contribution: new ObjectEqualFilter<TDTXData>('dtx_alternate_2', 'net equity under separate gaap')
};
const _coreCallback = batchDiffCallback.bind(
	this, [
		'dtx_income_core_base',
		'dtx_final_values_core_base',
		'dtx_opening_correction_pnl_base'
	],
	['dtx_prior_year_income_core_base']
);
const _nonCoreCallback = batchDiffCallback.bind(
	this, ['dtx_income_non_core_base', 'dtx_final_values_non_core_base'],
	['dtx_prior_year_income_non_core_base']
);

const addOperator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(_commonFilter, _contributionFiltersToAdd, _coreCallback, _nonCoreCallback);
const substractOperator = new TaxProofOperatorWrapper<TDTXData, [DTXDataRuleMatcher]>(_commonFilter, _contributionFiltersToSubstract, _coreCallback, _nonCoreCallback)

export const netProfitAfterTaxCalculator: IUsualTaxProofOperatorWithRules = {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, ruleMatcher: DTXDataRuleMatcher): TFinNumber {
		const addLines = new AndFilter([_commonFilter, _contributionFiltersToAdd[contributionLevel]]).evaluateArray(lines);
		if (addLines.length === 0) {
			return undefined;
		}
		return Sum.operate(
			addOperator.execute(lines, contributionLevel, coreNonCore, ruleMatcher),
			Opposite.operate(substractOperator.execute(lines, contributionLevel, coreNonCore, ruleMatcher))
		);
	}
}
