import {describe, expect, it} from 'vitest';
import {DtxMock1} from './mocks/mocks-1.ts';
import {DTXAlgoMain} from '../src/dtx-algo.ts';

describe('DTXCompilesTests', () => {
    it('main algorithm compiles and runs', () => {
        expect(() => {
            new DTXAlgoMain().compute(DtxMock1.data, DtxMock1.rules, {group_reference_rate_as_local: true, group_reference_rate_as_group: false});
        }).not.toThrow();
    });
});
