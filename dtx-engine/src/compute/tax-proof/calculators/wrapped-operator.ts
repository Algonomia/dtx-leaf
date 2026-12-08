import {EDTXContributionLevel, EDTXCoreNonCore} from '../../../std/dtx-enums.ts';
import {type AFilter, AndFilter} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../input/data.interfaces.ts';
import type { TNumber } from '@algonomia/ts-shared';

type TOperators<Input, Args extends unknown[] = []> = {
	[K in keyof typeof EDTXContributionLevel]: {
		[K in keyof typeof EDTXCoreNonCore]: TaxProofOperator<Input, Args>
	}
};

class TaxProofOperator<Input = TDTXData, Args extends unknown[] = []> {
	constructor(
		private _filter: AFilter<Input>,
		private _callback: ((lines: Input[], ...args: Args) => TNumber)
	) {}

	execute(lines: Input[], ...args: Args): TNumber {
		const filteredLines = this._filter.evaluateArray(lines);
		return this._callback(filteredLines, ...args);
	}
}

export class TaxProofOperatorWrapper<Input = TDTXData, Args extends unknown[] = []> {
	private _operator: TOperators<Input, Args>;

	constructor(
		private _commonFilter: AFilter<Input>,
		private _contributionFilters: {[K in keyof typeof EDTXContributionLevel]: AFilter<Input>},
		private _callbackCore: ((lines: Input[], ...args: Args) => TNumber),
		private _callbackNonCore: ((lines: Input[], ...args: Args) => TNumber)
	) {
		this._operator = this._setOperators();
	}

	private _setOperators(): TOperators<Input, Args> {
		return {
			'Local': {
				'Core': this._getOperator(EDTXContributionLevel.Local, EDTXCoreNonCore.Core),
				'NonCore': this._getOperator(EDTXContributionLevel.Local, EDTXCoreNonCore.NonCore)
			},
			'Reporting': {
				'Core': this._getOperator(EDTXContributionLevel.Reporting, EDTXCoreNonCore.Core),
				'NonCore': this._getOperator(EDTXContributionLevel.Reporting, EDTXCoreNonCore.NonCore)
			},
			'Separate': {
				'Core': this._getOperator(EDTXContributionLevel.Separate, EDTXCoreNonCore.Core),
				'NonCore': this._getOperator(EDTXContributionLevel.Separate, EDTXCoreNonCore.NonCore)
			},
			'Contribution': {
				'Core': this._getOperator(EDTXContributionLevel.Contribution, EDTXCoreNonCore.Core),
				'NonCore': this._getOperator(EDTXContributionLevel.Contribution, EDTXCoreNonCore.NonCore)
			}
		};
	}

	private _getOperator(contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TaxProofOperator<Input, Args> {
		const filter = new AndFilter<Input>([this._commonFilter, this._contributionFilters[contributionLevel]]);
		if (coreNonCore === EDTXCoreNonCore.NonCore) {
			return new TaxProofOperator<Input, Args>(filter, this._callbackNonCore);
		} else {
			return new TaxProofOperator<Input, Args>(filter, this._callbackCore);
		}
	}

	execute(lines: Input[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore, ...args: Args): TNumber {
		return this._operator[contributionLevel][coreNonCore]?.execute(lines, ...args);
	}
}
