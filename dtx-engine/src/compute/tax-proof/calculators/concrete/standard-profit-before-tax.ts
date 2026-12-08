import {Sum} from '../../../../std/operations.ts';
import {AndFilter, GetNoneFilter, ObjectEqualFilter} from '@algonomia/ts-shared';
import type { TDTXData } from '../../../../input/data.interfaces.ts';
import {EBasket, type EDTXContributionLevel, type EDTXCoreNonCore} from '../../../../std/dtx-enums.ts';
import {batchDiffCallback} from '../callbacks.ts';
import {TaxProofOperatorWrapper} from '../wrapped-operator.ts';
import type { IUsualTaxProofOperator } from '../tax-proof-operator.ts';
import type { TFinNumber } from '../../../../std/std-types.ts';
import {Opposite} from '@algonomia/ts-shared';

const _commonFilter = new ObjectEqualFilter<TDTXData>('dtx_basket', EBasket.STANDARD);
const _contributionFiltersToAdd = {
    Local: new ObjectEqualFilter<TDTXData>('dtx_level_3', 'local gaap result before tax'),
    Reporting: new ObjectEqualFilter<TDTXData>('dtx_level_4', 'reporting result before tax'),
    Separate: new ObjectEqualFilter<TDTXData>('dtx_level_2', 'separate gaap result before tax'),
    Contribution: new ObjectEqualFilter<TDTXData>('dtx_level_1', 'group gaap result before tax')
};
const _contributionFiltersToSubstract = {
    Local: new GetNoneFilter<TDTXData>(),
    Reporting: new ObjectEqualFilter<TDTXData>('dtx_level_3', 'local gaap result before tax'),
    Separate: new ObjectEqualFilter<TDTXData>('dtx_level_3', 'reporting level result before tax'),
    Contribution: new ObjectEqualFilter<TDTXData>('dtx_level_2', 'separate gaap result before tax')
};
const _coreCallback = batchDiffCallback.bind(
    this, [
        'dtx_income_core_base', 'dtx_final_values_core_base'
    ],
    ['dtx_prior_year_income_core_base']
);
const _nonCoreCallback = batchDiffCallback.bind(
    this, [
        'dtx_income_non_core_base', 'dtx_final_values_non_core_base'
    ],
    ['dtx_prior_year_income_non_core_base']
);

const addOperator = new TaxProofOperatorWrapper(_commonFilter, _contributionFiltersToAdd, _coreCallback, _nonCoreCallback);
const substractOperator = new TaxProofOperatorWrapper(_commonFilter, _contributionFiltersToSubstract, _coreCallback, _nonCoreCallback)

export const standardProfitBeforeTaxCalculator: IUsualTaxProofOperator = {
    execute(lines: TDTXData[], contributionLevel: EDTXContributionLevel, coreNonCore: EDTXCoreNonCore): TFinNumber {
        const addLines = new AndFilter([_commonFilter, _contributionFiltersToAdd[contributionLevel]]).evaluateArray(lines);
        if (addLines.length === 0) {
            return undefined;
        }
        return Sum.operate(
            addOperator.execute(lines, contributionLevel, coreNonCore),
            Opposite.operate(substractOperator.execute(lines, contributionLevel, coreNonCore))
        );
    }
}