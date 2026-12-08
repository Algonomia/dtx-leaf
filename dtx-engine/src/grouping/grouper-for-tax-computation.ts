import type { IDTXDataIO } from '../input/data.interfaces.ts';
import type { IDTXTaxComputationSegmentation } from '../compute/tax-computation/interface.ts';
import { AGrouper } from '@algonomia/ts-shared';
import {SegmentComparator} from '@algonomia/ts-shared';

export class GrouperForTaxComputation extends AGrouper<IDTXDataIO, unknown, IDTXTaxComputationSegmentation> {
    protected __getKeys(line: IDTXDataIO): unknown[] {
        return [
            SegmentComparator.getGroupSegmentKey(line.value.dtx_entity_segmentation),
            SegmentComparator.getGroupSegmentKey(line.value.dtx_free_account_segmentation),
            line.value.dtx_level_1,
            line.value.dtx_basket
        ];
    }

    protected __getGrouping(line: IDTXDataIO): IDTXTaxComputationSegmentation {
        return {
            matched_entity_segmentation: line.value.dtx_entity_segmentation,
            matched_data_segmentation: line.value.dtx_free_account_segmentation,
            dtx_level_1: line.value.dtx_level_1,
            computed_cit_rate_basket: line.value.dtx_basket
        };
    }
}
