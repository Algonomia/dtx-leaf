import type { TDTXData } from './input/data.interfaces.ts';
import type { TDTXRules } from './input/rules.interfaces.ts';
import {DTXDataRuleMatcher} from './rule-matching/dtx-data-rule-matcher.ts';
import {ComputeTaxComputation} from './compute/tax-computation/tax-computation.ts';
import {ComputeDeferredTaxReport} from './compute/deferred-tax/deferred-tax-report.ts';
import {ComputeLevelRelatedDeferredLines} from './compute/level-related-deferred-lines/level-related-deferred-lines.ts';
import {ComputeTaxProof} from './compute/tax-proof/tax-proof.ts';
import type { TDTXTaxProofParams } from './compute/tax-proof/interface.ts';
import {ComputeRuleMatches} from './rule-matching/compute-rule-matches.ts';
import type { IMatchedRulesAndOrigins } from './rule-matching/interface.ts';

export class DTXAlgoMain {
    compute(lines: TDTXData[], rules: TDTXRules[], params: TDTXTaxProofParams) {
        const ruleMatcher = new DTXDataRuleMatcher(rules);

        const ruleMatchesCalculator = new ComputeRuleMatches(ruleMatcher);
        const taxComputationCalculator = new ComputeTaxComputation(ruleMatcher);
        const deferredReportCalculator = new ComputeDeferredTaxReport(ruleMatcher);
        const levelRelatedDeferredLinesCalculator = new ComputeLevelRelatedDeferredLines(ruleMatcher);

        const ruleMatches: IMatchedRulesAndOrigins[] = ruleMatchesCalculator.compute(lines);
        const fullTpReport = deferredReportCalculator.compute(lines);
        const levelRelatedDeferredLinesFull = levelRelatedDeferredLinesCalculator.compute(fullTpReport);
        const levelRelatedDeferredLines = params.method === 'net equity' ? levelRelatedDeferredLinesFull : []; // TODO: need some step clarification for this one
        const taxComputationIos = taxComputationCalculator.compute(lines, levelRelatedDeferredLines);

        const taxProofComputation = new ComputeTaxProof(ruleMatcher,  params);
        const taxProofIos = taxProofComputation.compute(
            lines, taxComputationIos, fullTpReport, levelRelatedDeferredLines
        );

        return {
            tax_computation_ios: taxComputationIos,
            deferred_report_ios: fullTpReport,
            level_related_deferred_lines_ios: levelRelatedDeferredLines,
            tax_proof_ios: taxProofIos,
            rule_matches: ruleMatches
        };
    }
}
