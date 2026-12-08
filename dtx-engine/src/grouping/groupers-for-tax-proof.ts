import type { TDTXData } from '../input/data.interfaces.ts';
import { AGrouper } from '@algonomia/ts-shared';
import type { TGroupSegments } from '@algonomia/ts-shared';
import {SegmentComparator} from '@algonomia/ts-shared';

export class GrouperByGroupSegment extends AGrouper<TDTXData, unknown, TGroupSegments> {
    protected __getKeys(line: TDTXData): unknown[] {
        return [SegmentComparator.getGroupSegmentKey(line.dtx_entity_segmentation)];
    }

    protected __getGrouping(line: TDTXData): TGroupSegments {
        return line.dtx_entity_segmentation;
    }
}
