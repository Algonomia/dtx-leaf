import type {TDTXAmountKey} from '../../../../input/data.interfaces.ts';
import {Sum} from '../../../../std/operations.ts';
import {type AFilter, AndFilter, ObjectEqualFilter, ObjectInFilter,} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {
	EBasket,
	type EDTXContributionLevel,
	EDTXCoreNonCore,
	EDTXSign,
	EDTXStep,
	ETypeOfDifference
} from '../../../../std/dtx-enums.ts';
import type { IUsualTaxProofOperatorWithRules } from '../tax-proof-operator.ts';
import type {DTXDataRuleMatcher} from '../../../../rule-matching/dtx-data-rule-matcher.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {Multiply} from '@algonomia/ts-shared';
import {DTXRateFetcher} from '../../../../rule-matching/dtx-rate-fetcher.ts';

const _commonFilter: AFilter<TDTXData> = new AndFilter([
	new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD),
	new ObjectEqualFilter<TDTXData>('dtx_type_of_difference', ETypeOfDifference.TEMPORARY_DIFFERENCES),
]);
const _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
	'Local': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.LOCAL_TO_TAX_STANDARD_RATE),
	'Reporting': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
	'Separate': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
	'Contribution': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE])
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

export const effectOfDifferenceBetweenCurrentAndDeferredTaxRateCalculator: IUsualTaxProofOperatorWithRules = {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, ruleMatcher: DTXDataRuleMatcher): TFinNumber {
		const filteredLines = _filterLines(lines, contributionLevel);
		const key = _getIncomeKeys(coreNonCore);
		const lineToValues = filteredLines.map(line => {
			const otherRate = DTXRateFetcher.getDTXLineDeferredOrDeferredConsoRate(line, ruleMatcher);
			const currentRate = DTXRateFetcher.getDTXLineCurrentYearRate(line, ruleMatcher);
			let diffRate = Number(otherRate) - Number(currentRate);
			if (line.dtx_sign === EDTXSign.Negative) {
				diffRate *= -1;
			}
			return Multiply.operate(diffRate, line[key]);
		});
		return Sum.operate(...lineToValues);
	}
};
