import type {TDTXAmountKey} from '../../../input/data.interfaces.ts';
import {Sum} from '../../../std/operations.ts';
import {type TDTXData, mapKeyRates} from '../../../input/data.interfaces.ts';
import {Multiply, Opposite} from '@algonomia/ts-shared';
import type {DTXDataRuleMatcher} from '../../../rule-matching/dtx-data-rule-matcher.ts';
import {
	EDTXCoreNonCore,
	EDTXPeriod,
	EDTXSign,
	ENature,
	ETaxRateMultiplication,
	ETypeOfDifference
} from '../../../std/dtx-enums.ts';
import {DTXRateFetcher} from '../../../rule-matching/dtx-rate-fetcher.ts';
import type { IDTXTaxComputationValue } from '../../tax-computation/interface.ts';
import type { IDTXDeferredTaxReportValue } from '../../deferred-tax/interface.ts';

export function batchSumCallback(keys: TDTXAmountKey[], lines: TDTXData[]) {
	const sumsByKey = keys.map(
		key => Sum.operate(...lines.map(line => line[key]))
	);
	return Sum.operate(...sumsByKey);
}

export function batchDtSumCallback(keys: (keyof IDTXDeferredTaxReportValue)[], lines: IDTXDeferredTaxReportValue[]) {
	const sumsByKey = keys.map(
		key => Sum.operate(...lines.map(line => line[key]))
	);
	return Sum.operate(...sumsByKey);
}

export function batchDiffCallback(addKeys: TDTXAmountKey[], substractKeys: TDTXAmountKey[], lines: TDTXData[]) {
	return Sum.operate(
		batchSumCallback(addKeys, lines),
		Opposite.operate(batchSumCallback(substractKeys, lines))
	);
}

export function _batchConvertAndSumBasesCallback(keys: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	const sumsByKey = keys.map(
		key => Sum.operate(
			...lines.map(line => _transformBaseCallback(key, line, ruleMatcher))
		)
	);
	return Sum.operate(...sumsByKey);
}

export function usualSumCallback(taxKeys: TDTXAmountKey[], baseKeys: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	return Sum.operate(
		batchSumCallback(taxKeys, lines),
		_batchConvertAndSumBasesCallback(baseKeys, lines, ruleMatcher)
	);
}

export function usualDiffCallback(taxKeysToAdd: TDTXAmountKey[], taxKeysToSubtract: TDTXAmountKey[], baseKeysToAdd: TDTXAmountKey[], baseKeysToSubstract: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	return Sum.operate(
		usualSumCallback(taxKeysToAdd, baseKeysToAdd, lines, ruleMatcher),
		Opposite.operate(usualSumCallback(taxKeysToSubtract, baseKeysToSubstract, lines, ruleMatcher))
	);
}

export function batchCitSumCallback(keys: (keyof IDTXTaxComputationValue)[], lines: IDTXTaxComputationValue[]) {
	// Sum skips null and undefined alike
	const sumsByKey = keys.map(key => Sum.operate(
		...lines.map(line => line[key] ?? undefined)
	));
	return Sum.operate(...sumsByKey);
}

export function batchCitDiffCallback(addKeys: (keyof IDTXTaxComputationValue)[], substractKeys: (keyof IDTXTaxComputationValue)[], lines: IDTXTaxComputationValue[]) {
	return Sum.operate(
		batchCitSumCallback(addKeys, lines),
		Opposite.operate(batchCitSumCallback(substractKeys, lines))
	);
}

function _transformBaseCallback(key: TDTXAmountKey, line: TDTXData, ruleMatcher: DTXDataRuleMatcher) {
	if (line.dtx_nature === ENature.Tax || line.dtx_type_of_difference === ETypeOfDifference.ADJUSTMENTS_ON_INCOME_TAXES) {
		return line[key];
	} else if (line.dtx_tax_rate_multiplication === ETaxRateMultiplication.NA) {
		return 0;
	} else {
		const period = mapKeyRates.get(key) ?? EDTXPeriod.CURRENT;
		const rate = DTXRateFetcher.getDTXLineRate(line, ruleMatcher, period);
		const sign = line.dtx_sign === EDTXSign.Negative ? -1 : 1;
		return Multiply.operate(sign * Number(rate), line[key]);
	}
}

function batchSumXOpeningRateCallback(keys: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	const sumsByKey = keys.map(key => Sum.operate(
		...lines.map(line => Multiply.operate(DTXRateFetcher.getDTXLineRate(line, ruleMatcher, EDTXPeriod.OPENING) ?? undefined, line[key]))
	));
	return Sum.operate(...sumsByKey);
}

function batchSumXCurrentYearRateCallback(keys: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	const sumsByKey = keys.map(key => Sum.operate(
		...lines.map(line => Multiply.operate(DTXRateFetcher.getDTXLineRate(line, ruleMatcher, EDTXPeriod.CURRENT) ?? undefined, line[key]))
	));
	return Sum.operate(...sumsByKey);
}

function batchSumXClosingYearRateCallback(keys: TDTXAmountKey[], lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher) {
	const sumsByKey = keys.map(key => Sum.operate(
		...lines.map(line => Multiply.operate(DTXRateFetcher.getDTXLineRate(line, ruleMatcher, EDTXPeriod.CLOSING) ?? undefined, line[key]))
	));
	return Sum.operate(...sumsByKey);
}
export function changeInTaxRatePnlCallback (
	coreNonCore: EDTXCoreNonCore, lines: TDTXData[], ruleMatcher: DTXDataRuleMatcher
) {
	const changeInTaxRateKeys: TDTXAmountKey[] = coreNonCore === EDTXCoreNonCore.Core ? ['dtx_change_in_tax_rate_pnl_tax'] : [];
	const changeInTaxRateOciTaxKeys: TDTXAmountKey[] = coreNonCore === EDTXCoreNonCore.Core ? ['dtx_change_in_tax_rate_oci_tax'] : [];
	const openingKeys: TDTXAmountKey[] = coreNonCore === EDTXCoreNonCore.Core ? [
		'dtx_final_values_core_base', 'dtx_opening_base', 'dtx_perimeter_entry_base',
		'dtx_change_in_consolidation_method_base'
	] : ['dtx_final_values_non_core_base'];
	const inversedOpeningKeys: TDTXAmountKey[] = coreNonCore === EDTXCoreNonCore.Core ? ['dtx_prior_year_income_core_base'] : ['dtx_prior_year_income_non_core_base'];
	const currentYearKeys: TDTXAmountKey[] = coreNonCore === EDTXCoreNonCore.Core ? [
		'dtx_change_in_accounting_policy_base', 'dtx_dividends_paid_base', 'dtx_income_core_base',
		'dtx_in_year_change_in_scope_base', 'dtx_oci_base', 'dtx_reclass_and_other_base',
		'dtx_cta_base', 'dtx_opening_correction_pnl_base'
	] : ['dtx_income_non_core_base'];
	const sumChangeInTaxRatePnlTax = batchSumCallback(changeInTaxRateKeys, lines);
	const sumChangeInTaxRateOciTax = Opposite.operate(
		batchSumCallback(changeInTaxRateOciTaxKeys, lines)
	);
	const sumOpeningForClosing = batchSumXClosingYearRateCallback(openingKeys, lines, ruleMatcher);
	const sumInverseOpeningForClosing = Opposite.operate(
		batchSumXClosingYearRateCallback(inversedOpeningKeys, lines, ruleMatcher)
	);
	const sumCurrentYearForClosing = batchSumXClosingYearRateCallback(currentYearKeys, lines, ruleMatcher);
	const sumOpening = Opposite.operate(
		batchSumXOpeningRateCallback(openingKeys, lines, ruleMatcher)
	);
	const sumOpeningInversed = batchSumXOpeningRateCallback(inversedOpeningKeys, lines, ruleMatcher);
	const sumCurrentYear = Opposite.operate(
		batchSumXCurrentYearRateCallback(currentYearKeys, lines, ruleMatcher)
	);
	return Sum.operate(
		sumOpeningForClosing, sumInverseOpeningForClosing, sumCurrentYearForClosing,
		sumChangeInTaxRatePnlTax, sumChangeInTaxRateOciTax, sumOpening, sumOpeningInversed, sumCurrentYear
	);
}

