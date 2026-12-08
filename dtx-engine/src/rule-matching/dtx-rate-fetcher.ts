import type { TDTXData } from '../input/data.interfaces.ts';
import type { TDTXRuleValues } from '../input/rules.interfaces.ts';
import {EBasket, EDTXPeriod, ETaxRateMultiplication} from '../std/dtx-enums.ts';
import type {DTXDataRuleMatcher} from './dtx-data-rule-matcher.ts';
import type { TRate } from '../std/std-types.ts';
import type { TGroupSegments } from '@algonomia/ts-shared';
import {ETaxProofRate} from '../compute/tax-proof/interface.ts';

export class DTXRateFetcher {


    static getDTXLineCurrentYearRate(line: TDTXData, ruleMatcher: DTXDataRuleMatcher): TRate {
        return this.getDTXLineRate(line, ruleMatcher, EDTXPeriod.CURRENT, ETaxRateMultiplication.CURRENT_RATE, EBasket.STANDARD);
    }

    static getDTXLineDeferredOrDeferredConsoRate(line: TDTXData, ruleMatcher: DTXDataRuleMatcher): TRate {
        switch (line.dtx_tax_rate_multiplication) {
            case ETaxRateMultiplication.DEFERRED_RATE_CONSO: return this.getDTXLineDeferredConsoRate(line, ruleMatcher);
            case ETaxRateMultiplication.DEFERRED_RATE: return this.getDTXLineDeferredRate(line, ruleMatcher);
        }
        return this.getDTXLineDeferredConsoRate(line, ruleMatcher) ?? this.getDTXLineDeferredRate(line, ruleMatcher);
    }

    static getDTXLineDeferredRate(line: TDTXData, ruleMatcher: DTXDataRuleMatcher): TRate {
        return this.getDTXLineRate(line, ruleMatcher, EDTXPeriod.CURRENT, ETaxRateMultiplication.DEFERRED_RATE, EBasket.STANDARD);
    }

    static getDTXLineDeferredConsoRate(line: TDTXData, ruleMatcher: DTXDataRuleMatcher): TRate {
        return this.getDTXLineRate(line, ruleMatcher, EDTXPeriod.CURRENT, ETaxRateMultiplication.DEFERRED_RATE_CONSO, EBasket.STANDARD);
    }

    static getDTXLineRate(
        line: TDTXData, ruleMatcher: DTXDataRuleMatcher, period: EDTXPeriod,
        overrideTaxMulti?: ETaxRateMultiplication, overrideBasket?: EBasket
    ): TRate {
        const lineRate = this._getLineRateIfExist(line, period);
        if (!!lineRate && !isNaN(lineRate)) {
            return lineRate;
        }
        const matchedRule = ruleMatcher.getDataRuleValue(line, overrideTaxMulti, overrideBasket);
        return this.getRulePeriodRate(matchedRule, period);
    }

    static getDTXTaxProofRate(entitySegment: TGroupSegments, ruleMatcher: DTXDataRuleMatcher, mode: ETaxProofRate) {
        const rule = ruleMatcher.getSegmentRuleValue(entitySegment, ETaxRateMultiplication.CURRENT_RATE, EBasket.STANDARD);
        if (mode === ETaxProofRate.GROUP) {
            return rule?.dtx_consolidation_tax_rate;
        } else if (mode === ETaxProofRate.LOCAL) {
            return rule?.dtx_current_year_rate;
        }
    }

    private static getRulePeriodRate(rule: TDTXRuleValues, period: EDTXPeriod) {
        switch (period) {
            case EDTXPeriod.OPENING:
                return rule.dtx_opening_rate;
            case EDTXPeriod.CURRENT:
                return rule.dtx_current_year_rate;
            case EDTXPeriod.CLOSING:
                return rule.dtx_closing_rate;
        }
        return 0;
    }

    private static _getLineRateIfExist(line: TDTXData, period: EDTXPeriod) {
        switch (period) {
            case EDTXPeriod.OPENING:
                if (line.dtx_opening_tax_rate) {
                    return line.dtx_opening_tax_rate;
                }
                break;
            case EDTXPeriod.CURRENT:
                if (line.dtx_annual_tax_rate) {
                    return line.dtx_annual_tax_rate;
                }
                break;
            case EDTXPeriod.CLOSING:
                if (line.dtx_closing_tax_rate) {
                    return line.dtx_closing_tax_rate;
                }
                break;
        }
        return 0;
    }
}
