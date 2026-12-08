import type { TDTXRuleSegment,TDTXRuleValues } from '../input/rules.interfaces.ts';
import type { TDTXData } from '../input/data.interfaces.ts';
import type {ENature} from '../std/dtx-enums.ts';

export type TDTXRuleSegmentAndNature = TDTXRuleSegment & {dtx_nature: ENature};
// Negative-sign segments carry every rule value negated, the recognition flag included (true -> -1).
export type TNegatedRuleValues = {[K in keyof TDTXRuleValues]?: number};
export type TMatchedRules = TDTXRuleSegmentAndNature & (TDTXRuleValues | TNegatedRuleValues);

export interface IMatchedRulesAndOrigins {
	value: TMatchedRules;
	origins: TDTXData[];
}
