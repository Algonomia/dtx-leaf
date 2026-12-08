import {describe, expect, it} from 'vitest';
import {DtxMock1} from './mocks/mocks-1.ts';
import {DTXDataRuleMatcher} from '../src/rule-matching/dtx-data-rule-matcher.ts';
import {DTXRateFetcher} from '../src/rule-matching/dtx-rate-fetcher.ts';
import {ETaxProofRate} from '../src/compute/tax-proof/interface.ts';

describe('DTXRateFetcherTests', () => {
    it('deferred rate from rules', () => {
        const line = {...DtxMock1.dtxLine1};
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXLineDeferredRate(line, ruleMatcher)).toBe(0.52);
    });

    it('deferred rate from line', () => {
        const line = {...DtxMock1.dtxLine2};
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXLineDeferredRate(line, ruleMatcher)).toBe(0.2);
    });

    it('current year rate from rules', () => {
        const line = {...DtxMock1.dtxLine1};
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXLineCurrentYearRate(line, ruleMatcher)).toBe(0.55);
    });

    it('current year rate from line', () => {
        const line = {...DtxMock1.dtxLine2};
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXLineCurrentYearRate(line, ruleMatcher)).toBe(0.2);
    });

    it('tax proof rate local', () => {
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXTaxProofRate(DtxMock1.dtxLine1.dtx_entity_segmentation, ruleMatcher, ETaxProofRate.LOCAL)).toBe(0.55);
    });

    it('tax proof rate group', () => {
        const ruleMatcher = new DTXDataRuleMatcher(DtxMock1.rules);
        expect(DTXRateFetcher.getDTXTaxProofRate(DtxMock1.dtxLine1.dtx_entity_segmentation, ruleMatcher, ETaxProofRate.GROUP)).toBe(0.7);
    });
});
