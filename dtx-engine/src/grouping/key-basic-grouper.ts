import { AGrouper } from '@algonomia/ts-shared';

export class KeyBasicGrouper<I> extends AGrouper<I, unknown, string> {
    constructor(private __groupByKeys: (keyof I)[][]) {
        super();
    }

    protected __getKeys(line: I): unknown[] {
        return this.__groupByKeys.flat().map(k => line[k]);
    }

    protected __getGrouping(line: I): string {
        return this.__groupByKeys.flat().map(k => String(line[k])).join(',');
    }
}
