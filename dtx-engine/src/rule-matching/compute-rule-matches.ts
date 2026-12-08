import type {DTXDataRuleMatcher} from './dtx-data-rule-matcher.ts';
import type { TDTXData } from '../input/data.interfaces.ts';
import {GrouperForRuleMatching} from '../grouping/grouper-for-rule-matching.ts';
import type { IMatchedRulesAndOrigins, TNegatedRuleValues } from './interface.ts';
import {EDTXSign, ENature} from '../std/dtx-enums.ts';
import type { TDTXRuleValues } from '../input/rules.interfaces.ts';

export class ComputeRuleMatches {
	private _grouper = new GrouperForRuleMatching();

	constructor(private _ruleMatcher: DTXDataRuleMatcher) {}

	compute(data: TDTXData[]): IMatchedRulesAndOrigins[] {
		const ruleGroups = this._grouper.group(data);
		return ruleGroups.map((([ruleSegment, matchedData]) => {
			const ruleValues: TDTXRuleValues = ruleSegment.dtx_nature === ENature.Tax
				? this._ruleMatcher.getNoEffectRate()
				: this._ruleMatcher.getSegmentRuleValue(
					ruleSegment.dtx_rule_segmentation, ruleSegment.dtx_tax_rate_multiplication, ruleSegment.dtx_basket
				);
			const signedRuleValues = ruleSegment.dtx_sign === EDTXSign.Negative ? _negate(ruleValues) : ruleValues;
			const rule = {...ruleSegment, ...signedRuleValues};
			return {value: rule, origins: matchedData};
		}));
	}
}

// Every key negated with the unary minus, booleans and missing values included (true -> -1, undefined -> NaN).
function _negate(ruleValues: TDTXRuleValues): TNegatedRuleValues {
	const negated: TNegatedRuleValues = {};
	for (const key of Object.keys(ruleValues) as (keyof TDTXRuleValues)[]) {
		negated[key] = -Number(ruleValues[key]);
	}
	return negated;
}
