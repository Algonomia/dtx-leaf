import type { TDTXData } from '../input/data.interfaces.ts';
import { AGrouper } from '@algonomia/ts-shared';
import type { TDTXRuleSegmentAndNature } from '../rule-matching/interface.ts';
import {SegmentComparator} from '@algonomia/ts-shared';

export class GrouperForRuleMatching extends AGrouper<TDTXData, unknown, TDTXRuleSegmentAndNature> {
    protected __getKeys(line: TDTXData): unknown[] {
        return [
            SegmentComparator.getGroupSegmentKey(line.dtx_entity_segmentation),
            line.dtx_tax_rate_multiplication,
            line.dtx_basket,
            line.dtx_nature,
            line.dtx_sign
        ];
    }

    protected __getGrouping(line: TDTXData): TDTXRuleSegmentAndNature {
        return {
            dtx_rule_segmentation: line.dtx_entity_segmentation,
            dtx_tax_rate_multiplication: line.dtx_tax_rate_multiplication,
            dtx_basket: line.dtx_basket,
            dtx_nature: line.dtx_nature,
            dtx_sign: line.dtx_sign
        };
    }
}
