import type {TDTXAmountKey} from '../../../../input/data.interfaces.ts';
import {Sum} from '../../../../std/operations.ts';
import {Multiply} from '@algonomia/ts-shared';
import {
	type AFilter, AndFilter,
	ObjectEqualFilter,
	ObjectInFilter
} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {
	EBasket,
	type EDTXContributionLevel,
	EDTXCoreNonCore,
	EDTXSign,
	EDTXStep
} from '../../../../std/dtx-enums.ts';
import type { TFinNumber, TRate } from '../../../../std/std-types.ts';
import type { IUsualTaxProofOperatorWithRefRate } from '../tax-proof-operator.ts';

class IncomeTransferredToOrFromTaxGroupCalculator implements IUsualTaxProofOperatorWithRefRate {
	private _commonFilter = new AndFilter<TDTXData>([
		new ObjectEqualFilter<TDTXData>('dtx_sub_account', 'income transferred to/from the tax group'),
		new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD)
	]);
	private _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<TDTXData>} = {
		'Local': new ObjectInFilter<TDTXData>('dtx_step', [
			EDTXStep.LOCAL_TO_TAX_STANDARD_RATE, EDTXStep.LOCAL_TO_TAX_OTHER_RATE
		]),
		'Reporting': new ObjectEqualFilter<TDTXData>('dtx_step', EDTXStep.REPORTING_TO_LOCAL),
		'Separate': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.REPORTING_TO_SEPARATE, EDTXStep.SEPARATE_TO_REPORTING]),
		'Contribution': new ObjectInFilter<TDTXData>('dtx_step', [EDTXStep.SEPARATE_TO_CONTRIBUTION, EDTXStep.CONTRIBUTION_TO_SEPARATE])
	}

	execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, referenceRate: TRate): TFinNumber {
		const key: TDTXAmountKey = this._getIncomeKey(coreNonCore);
		const filteredLines = this._filterLines(lines, contributionLevel);
		const lineToValues = filteredLines.map(line => {
			return Multiply.operate(this._sign(line), line[key]);
		});
		return Multiply.operate(-Number(referenceRate), Sum.operate(...lineToValues));
	}

	private _sign(line: TDTXData) {
		if (line.dtx_sign === EDTXSign.Negative) {
			return -1;
		}
		return 1;
	}

	private _getIncomeKey(coreNonCore: EDTXCoreNonCore) {
		return coreNonCore === EDTXCoreNonCore.Core ? 'dtx_income_core_base' : 'dtx_income_non_core_base';
	}

	private _filterLines(lines: TDTXData[], contributionLevel: EDTXContributionLevel) {
		return lines.filter(line => this._commonFilter.evaluate(line) && this._contributionFilters[contributionLevel].evaluate(line));
	}
}

export const incomeTransferredToOrFromTaxGroupCalculator = new IncomeTransferredToOrFromTaxGroupCalculator();
