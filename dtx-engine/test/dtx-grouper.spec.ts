import {describe, expect, it} from 'vitest';
import {DtxMock1} from './mocks/mocks-1.ts';
import {GrouperForTaxComputation} from '../src/grouping/grouper-for-tax-computation.ts';
import {GrouperByGroupSegment} from '../src/grouping/groupers-for-tax-proof.ts';
import {KeyBasicGrouper} from '../src/grouping/key-basic-grouper.ts';
import {toDtxDataIO} from '../src/input/data.interfaces.ts';

describe('DTXGrouperTests', () => {
    describe('GrouperForTaxComputation', () => {
        it('empty data', () => {
            const result = new GrouperForTaxComputation().group([]);
            expect(result.length).toBe(0);
        });

        it('two distinct lines', () => {
            const io1 = toDtxDataIO(DtxMock1.dtxLine1);
            const io2 = toDtxDataIO(DtxMock1.dtxLine2);
            const result = new GrouperForTaxComputation().group([io1, io2]);
            expect(result.length).toBe(2);
            expect(result[0][1].length).toBe(1);
            expect(result[1][1].length).toBe(1);
            expect(result[0][1][0]).toBe(io1);
            expect(result[1][1][0]).toBe(io2);
        });

        it('duplicate lines', () => {
            const io1 = toDtxDataIO(DtxMock1.dtxLine1);
            const result = new GrouperForTaxComputation().group([io1, io1, io1]);
            expect(result.length).toBe(1);
            expect(result[0][1].length).toBe(3);
        });
    });

    describe('GrouperByGroupSegment', () => {
        it('empty data', () => {
            const result = new GrouperByGroupSegment().group([]);
            expect(result.length).toBe(0);
        });

        it('two distinct lines', () => {
            const result = new GrouperByGroupSegment().group(DtxMock1.data);
            expect(result.length).toBe(2);
            expect(result[0][1].length).toBe(1);
            expect(result[1][1].length).toBe(1);
            expect(result[0][1][0]).toBe(DtxMock1.dtxLine1);
            expect(result[1][1][0]).toBe(DtxMock1.dtxLine2);
        });

        it('duplicate lines', () => {
            const result = new GrouperByGroupSegment().group([
                DtxMock1.dtxLine1, DtxMock1.dtxLine1, DtxMock1.dtxLine1
            ]);
            expect(result.length).toBe(1);
            expect(result[0][1].length).toBe(3);
        });
    });

    describe('KeyBasicGrouper', () => {
        it('empty data', () => {
            const result = new KeyBasicGrouper([['dtx_primary_account']]).group([]);
            expect(result.length).toBe(0);
        });

        it('two distinct lines', () => {
            const result = new KeyBasicGrouper([['dtx_primary_account']]).group(DtxMock1.data);
            expect(result.length).toBe(2);
            expect(result[0][1].length).toBe(1);
            expect(result[1][1].length).toBe(1);
            expect(result[0][1][0]).toBe(DtxMock1.dtxLine1);
            expect(result[1][1][0]).toBe(DtxMock1.dtxLine2);
            expect(result[0][0]).toBe('t1');
            expect(result[1][0]).toBe('t2');
        });

        it('duplicate lines', () => {
            const result = new KeyBasicGrouper([['dtx_primary_account']]).group([
                DtxMock1.dtxLine1, DtxMock1.dtxLine1, DtxMock1.dtxLine1
            ]);
            expect(result.length).toBe(1);
            expect(result[0][1].length).toBe(3);
            expect(result[0][0]).toBe('t1');
        });
    });
});
