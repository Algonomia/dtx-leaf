import {RuleMatcher, type IRuleMatcherSchema, type TGroupSegments} from '@algonomia/ts-shared';
import type {TDTXData} from '../input/data.interfaces.ts';
import type {TDTXRuleMatch, TDTXRules, TDTXRuleValues} from '../input/rules.interfaces.ts';
import {EBasket, ETaxRateMultiplication} from '../std/dtx-enums.ts';

// What a rule is matched against: an entity segmentation under a tax rate multiplication and a basket.
// a type, not an interface: ts-shared's RuleMatcher needs types assignable to Record<string, unknown>
// oxlint-disable-next-line typescript/consistent-type-definitions
type TRuleMatchKey = {
    dtx_entity_segmentation: TGroupSegments;
    dtx_tax_rate_multiplication: ETaxRateMultiplication;
    dtx_basket: EBasket;
};

type TRuleValueKey = keyof TDTXRuleValues;

// Order of the keys in every matched result.
const RULE_VALUE_KEYS = [
    'dtx_consolidation_tax_rate', 'dtx_opening_rate', 'dtx_current_year_rate', 'dtx_closing_rate',
    'dtx_deferred_tax_recognized_in_local_gaap',
] as const satisfies readonly TRuleValueKey[];

const SCHEMA: IRuleMatcherSchema<TDTXRules, TRuleMatchKey, TRuleValueKey> = {
    segmentKeys: [{valueSegmentKey: 'dtx_entity_segmentation', ruleSegmentKey: 'dtx_rule_segmentation'}],
    equalityKeys: [
        {valueKey: 'dtx_tax_rate_multiplication', ruleKey: 'dtx_tax_rate_multiplication'},
        {valueKey: 'dtx_basket', ruleKey: 'dtx_basket'},
    ],
    valueKeys: RULE_VALUE_KEYS,
};

// Finest matching rule first: each value comes from the finest rule that defines it.
export class DTXDataRuleMatcher {
    private readonly _matcher: RuleMatcher<TDTXRules, TRuleMatchKey, TRuleValueKey>;

    constructor(rules: TDTXRules[]) {
        this._matcher = new RuleMatcher(rules, SCHEMA);
    }

    getDataRuleMatch(dataLine: TDTXData): TDTXRuleMatch {
        return {id: dataLine.id, ...this.getDataRuleValue(dataLine)};
    }

    getDataRuleValue(dataLine: TDTXData, overrideTaxMulti?: ETaxRateMultiplication, overrideBasket?: EBasket): TDTXRuleValues {
        return this.getSegmentRuleValue(
            dataLine.dtx_entity_segmentation,
            overrideTaxMulti ?? dataLine.dtx_tax_rate_multiplication,
            overrideBasket ?? dataLine.dtx_basket,
        );
    }

    getSegmentRuleValue(
        groupSegment: TGroupSegments,
        taxMultiplication: ETaxRateMultiplication = ETaxRateMultiplication.CURRENT_RATE,
        basket: EBasket = EBasket.STANDARD,
    ): TDTXRuleValues {
        return this._matcher.match({
            dtx_entity_segmentation: groupSegment,
            dtx_tax_rate_multiplication: taxMultiplication,
            dtx_basket: basket,
        });
    }

    getNoEffectRate(): TDTXRuleValues {
        return {
            dtx_consolidation_tax_rate: 1, dtx_opening_rate: 1,
            dtx_current_year_rate: 1, dtx_closing_rate: 1,
            dtx_deferred_tax_recognized_in_local_gaap: true,
        };
    }
}
