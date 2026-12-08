import type {TDTXAmountKey} from '../../../../input/data.interfaces.ts';
import {Sum} from '../../../../std/operations.ts';
import type { IUsualTaxProofOperatorWithRules } from '../tax-proof-operator.ts';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {type EDTXContributionLevel, EDTXCoreNonCore, EDTXPeriod, EDTXStep} from '../../../../std/dtx-enums.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {type AFilter, GetNoneFilter, ObjectEqualFilter} from '@algonomia/ts-shared';
import {DTXRateFetcher} from '../../../../rule-matching/dtx-rate-fetcher.ts';
import {Multiply} from '@algonomia/ts-shared';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';

const _commonFilter: AFilter<TDTXData> =
	new ObjectEqualFilter<TDTXData>('dtx_primary_account', 'of which losses having expired unused');
const _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
	'Local': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.TAX_LOSSES_AND_TAX_CREDITS),
	'Reporting': new GetNoneFilter<TDTXData>(),
	'Separate': new GetNoneFilter<TDTXData>(),
	'Contribution': new GetNoneFilter<TDTXData>()
}
function _filterLines(lines: TDTXData[], contributionLevel: EDTXContributionLevel): TDTXData[] {
	return lines.filter(line => {
		return _contributionFilters[contributionLevel].evaluate(line) && _commonFilter.evaluate(line);
	});
}
function _getIncomeKeys(coreNonCore: EDTXCoreNonCore): TDTXAmountKey {
	if (coreNonCore === EDTXCoreNonCore.Core) {
		return 'dtx_income_core_base';
	} else {
		return 'dtx_income_non_core_base';
	}
}

export const expiredLossesUnusedGrossEffectCalculator: IUsualTaxProofOperatorWithRules = {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, ruleMatcher: DTXDataRuleMatcher): TFinNumber {
		const filteredLines = _filterLines(lines, contributionLevel);
		const key = _getIncomeKeys(coreNonCore);
		const lineToValues = filteredLines.map(line => {
			const openingRate = DTXRateFetcher.getDTXLineRate(line, ruleMatcher, EDTXPeriod.OPENING);
			return Multiply.operate(openingRate ?? undefined, line[key]);
		});
		return Sum.operate(...lineToValues);
	}
};
