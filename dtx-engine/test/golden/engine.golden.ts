// Freeze gate: every computed output must stay byte-identical to the reference produced by the
// pre-modernisation engine (test/golden/reference), for the inputs in test/golden/inputs.
// Two allowances, nothing else:
// - segmentations ({level, value} lists) are compared in a canonical order. Segments are sets for the
//   engine; the previous engine sorted some of them in place, depending on its rule cache, so their
//   order in the reference is arbitrary.
// - invalid_data is compared on which rows are rejected and on each issue's path: zod 4 words its
//   issues differently from zod 3, the rejections themselves must not change.
import {readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {describe, expect, it} from 'vitest';
import {validateAndCompute, type IDTXComputeInput} from '../../src/index.ts';

const DIR = import.meta.dirname;
const CASES = readdirSync(path.join(DIR, 'inputs')).map(f => f.replace(/\.json\.gz$/, '')).sort();

function readGz(kind: 'inputs' | 'reference', name: string): unknown {
    return JSON.parse(gunzipSync(readFileSync(path.join(DIR, kind, `${name}.json.gz`))).toString('utf8'));
}

function isSegment(x: unknown): boolean {
    return typeof x === 'object' && x !== null && !Array.isArray(x) && Object.keys(x).join() === 'level,value';
}

// segmentations in a canonical order (finest level first, then value), everything else as is
function canonical(x: unknown): unknown {
    if (Array.isArray(x)) {
        const items = x.map(canonical);
        if (items.length > 1 && items.every(isSegment)) {
            const segments = items as {level: number, value: string}[];
            return [...segments].sort((a, b) => b.level - a.level || (a.value < b.value ? -1 : a.value > b.value ? 1 : 0));
        }
        return items;
    }
    if (typeof x === 'object' && x !== null) {
        return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, canonical(v)]));
    }
    return x;
}

interface IIssue {
    path: (string | number)[];
}

type TRejection = Record<string, unknown> & {errors?: IIssue[]};

// a rejected row without the wording of its issues: the row as received, and the path of each issue
function rejectionShape(rows: TRejection[]): unknown[] {
    return rows.map(({errors, ...row}) => ({row, issuePaths: (errors ?? []).map(issue => issue.path.join('.'))}));
}

describe('golden', () => {
    it.each(CASES)('%s', name => {
        const input = readGz('inputs', name) as IDTXComputeInput;
        const reference = readGz('reference', name) as Record<string, unknown> & {invalid_data: TRejection[]};
        const {invalid_data: invalidData, ...computed} = JSON.parse(JSON.stringify(validateAndCompute(input))) as
            Record<string, unknown> & {invalid_data: TRejection[]};
        const {invalid_data: referenceInvalidData, ...referenceComputed} = reference;

        expect(JSON.stringify(canonical(computed))).toBe(JSON.stringify(canonical(referenceComputed)));
        expect(canonical(rejectionShape(invalidData))).toEqual(canonical(rejectionShape(referenceInvalidData)));
    });
});
