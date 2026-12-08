import type {EDTXContributionLevel, EDTXCoreNonCore} from '../../../std/dtx-enums.ts';
import type { TDTXData } from '../../../input/data.interfaces.ts';
import type { TFinNumber, TRate } from '../../../std/std-types.ts';
import type {DTXDataRuleMatcher} from '../../../rule-matching/dtx-data-rule-matcher.ts';
import type { TDTXTaxComputationLine } from '../../tax-computation/interface.ts';
import type { TDTXDeferredTaxReportLine } from '../../deferred-tax/interface.ts';

export interface IUsualTaxProofOperator {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber;
}

export interface IUsualTaxProofWithDTReportOperator {
	execute(lines: TDTXDeferredTaxReportLine[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber;
}

export interface IUsualTaxProofOperatorWithRules {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, rule_matcher: DTXDataRuleMatcher): TFinNumber;
}

export interface IUsualTaxProofOperatorWithCIT {
	execute(lines: TDTXData[], tax_computation_lines: TDTXTaxComputationLine[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber;
}

export interface IUsualTaxProofOperatorWithRulesAndCIT {
	execute(lines: TDTXData[], tax_computation_lines: TDTXTaxComputationLine[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, rule_matcher: DTXDataRuleMatcher): TFinNumber;
}

export interface IUsualTaxProofOperatorWithRefRate {
	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, reference_rate: TRate): TFinNumber;
}


