import {Sum as SharedSum, type TNumber} from '@algonomia/ts-shared';

// DTX sums skip every operand that is not a finite number (NaN and ±Infinity as well as null and
// undefined): an unusable amount must not erase the others. ts-shared's Sum only skips null and undefined.
export class Sum {
    static operate(...numbers: TNumber[]): TNumber {
        return SharedSum.operate(...numbers.map(x => typeof x === 'number' && !Number.isFinite(x) ? undefined : x));
    }
}
