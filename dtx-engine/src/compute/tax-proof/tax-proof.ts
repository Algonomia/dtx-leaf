import {Sum} from '../../std/operations.ts';
import type { TDTXData } from '../../input/data.interfaces.ts';
import type { TDTXTaxComputationLine,ITaxComputationIO } from '../tax-computation/interface.ts';
import type { IDeferredReportIO,TDTXDeferredTaxReportLine } from '../deferred-tax/interface.ts';
import {GrouperByGroupSegment} from '../../grouping/groupers-for-tax-proof.ts';
import type {DTXDataRuleMatcher} from '../../rule-matching/dtx-data-rule-matcher.ts';
import {DTXRateFetcher} from '../../rule-matching/dtx-rate-fetcher.ts';
import {EDTXContributionLevel, EDTXCoreNonCore} from '../../std/dtx-enums.ts';
import {netProfitAfterTaxCalculator} from './calculators/concrete/net-profit-after-tax.ts';
import {
    currentTaxItemsUnderSelectedGaapCalculator
} from './calculators/concrete/current-tax-items-under-selected-gaap.ts';
import {
    deferredTaxesUnderSelectedGaapCalculator
} from './calculators/concrete/deferred-taxes-under-selected-gaap.ts';
import {
    permanentDifferencesCarsExpensesCalculator,
    permanentDifferencesDividendsReceivedCalculator,
    permanentDifferencesFinesAndPenaltiesCalculator,
    permanentDifferencesFlowThroughEntityTransferToParentCalculator,
    permanentDifferencesGainOrLossOnSharesDisposalCalculator,
    permanentDifferencesImpairmentOfSharesCalculator,
    permanentDifferencesLtiShareBasedPaymentIfrs2Calculator,
    permanentDifferencesMealsAndEntertainmentCalculator,
    permanentDifferencesNonDeductibleFinancialInterestsPermCalculator,
    permanentDifferencesNonDeductibleGoodwillAmortizationCalculator,
    permanentDifferencesNonDeductibleTaxReservesCalculator,
    permanentDifferencesNonTaxableCapitalGainsOnParticipationSharesCalculator,
    permanentDifferencesOtherFinancialItemsCalculator,
    permanentDifferencesOtherPermanentDifferencesCalculator,
    permanentDifferencesOtherTaxesCalculator,
    permanentDifferencesPermanentEstablishmentBranchResultCalculator,
    permanentDifferencesPharmaceuticalTaxesCalculator,
    permanentDifferencesCalculator,
    permanentDifferencesPrimaryEmployeesCalculator,
    permanentDifferencesPrimaryIntangibleAndTangibleAssetsCalculator,
    permanentDifferencesPrimaryNonDeductibleTaxesCalculator,
    permanentDifferencesPrimaryOtherPermanentDifferencesCalculator,
    permanentDifferencesPrimaryPermanentFinancialItemsCalculator,
    permanentDifferencesPrimaryReclassificationAccountingOrTaxCalculator,
    permanentDifferencesRAndDTaxCreditCalculator,
    permanentDifferencesSponsorshipExpensesCalculator,
    permanentDifferencesTaxIncentivesCalculator,
    permanentDifferencesTaxablePortionOfDividendsCalculator,
    permanentDifferencesTaxableResultAtReducedRateCalculator,
    permanentDifferencesPrimaryOtherTemporaryDifferencesCalculator,
    permanentDifferencesConsoEntriesOnlyCalculator,
    permanentDifferencesOtherIntangibleAndTangibleAssetsCalculator,
    permanentDifferencesProvisionOnRAndDTaxCreditCalculator,
    permanentDifferencesOtherReclassificationCalculator,
    permanentDifferencesRebatesClawbackSpendingReviewCalculator,
    permanentDifferencesPrimaryFinesAndPenaltiesCalculator,
    permanentDifferencesPrimaryRealizedGainsOrLossesOnEquityInvestmentCalculator,
    permanentDifferencesPrimaryFinancialExpensesCalculator,
    permanentDifferencesPrimaryParentPickUpOfRevenueInFlowThroughEntityCalculator,
    permanentDifferencesPrimaryFlowThroughEntityTransferToParentsCalculator,
    permanentDifferencesPrimaryTaxCreditsCalculator,
    permanentDifferencesPrimaryCvaeFranceOnlyCalculator,
    permanentDifferencesPrimaryImpairmentChargeReversalForWhichNoTaxReliefIsAvailableCalculator,
    permanentDifferencesPrimaryIncomeTaxedAtReducedRateCalculator,
    permanentDifferencesPrimaryDividendesCalculator,
    permanentDifferencesPrimaryDividendReceivedCalculator,
    permanentDifferencesDrDividendReceivedCalculator,
    permanentDifferencesDrDividendReceivedTaxablePortionCalculator,
    permanentDifferencesPrimaryEquityInvestmentsAndSecuritiesCalculator,
    permanentDifferencesEliminationOfEquityInvestmentsCalculator,
    permanentDifferencesOwnSharesTaxableGainOrLossCalculator,
    permanentDifferencesOtherCapitalGainsAndLossesOnSecuritiesCalculator,
    permanentDifferencesOtherCapitalGainsAndLossesOnEquityInvestmentsCalculator,
    permanentDifferencesImpairmentOnSecuritiesCalculator,
    permanentDifferencesEliminationOfSecuritiesImpairmentCalculator,
    permanentDifferencesPrimaryNonDeductibleExpensesAndNonTaxableIncomeCalculator,
    permanentDifferencesNdeEntertainmentExpensesCalculator,
    permanentDifferencesNdeCharitableContributionsCalculator,
    permanentDifferencesNdeOtherNonDeductibleExpensesCalculator,
    permanentDifferencesNdeOtherNonTaxableIncomeCalculator,
    permanentDifferencesNdeProvisionForTaxRiskCalculator,
    permanentDifferencesNdePenaltiesCalculator,
    permanentDifferencesNdeMealsAndEntertainmentCalculator,
    permanentDifferencesNdeInterestIncomeCalculator,
    permanentDifferencesPrimaryGoodwillCalculator,
    permanentDifferencesGoodwillPpaCalculator,
    permanentDifferencesGoodwillOtherAdjustmentsCalculator,
    permanentDifferencesPrimaryPermFlowThroughEntityTransferToParentCalculator,
    permanentDifferencesPermFlowThroughEntityTransferToParentSubCalculator,
    permanentDifferencesPrimaryPermParentPickUpOfRevenueInFlowThroughEntityCalculator,
    permanentDifferencesPermParentPickUpOfRevenueInFlowThroughEntitySubCalculator,
    permanentDifferencesPrimaryOtherNonDeductibleExpensesNonTaxableIncomeCalculator,
    permanentDifferencesOndeOwnSharesCalculator,
    permanentDifferencesOndeHybridBondCalculator,
    permanentDifferencesOndeReclassificationFromPlToEquityCalculator,
    permanentDifferencesOndeOtherCalculator,
    permanentDifferencesOndeFdiiCalculator,
    permanentDifferencesOndeWithholdingGrossUpCalculator,
    permanentDifferencesOndeForeignTaxesCalculator,
    permanentDifferencesOndeRoyaltyAddbackCalculator,
    permanentDifferencesOndeCompanyCarTaxesCalculator,
    permanentDifferencesOndeGrantIncomeCalculator,
    permanentDifferencesOndeInvestmentIncomeCalculator,
    permanentDifferencesOndePensionsPaidCalculator,
    permanentDifferencesOndeNonDeductibleDepreciationOnCompanyVehiclesCalculator,
    permanentDifferencesOndeDonationsCalculator,
    permanentDifferencesOndeWithholdingCalculator,
    permanentDifferencesOndeTaxProvisionCalculator,
    permanentDifferencesOndeOtherTaxesCalculator,
    permanentDifferencesOndeEsEducationSurchargeCalculator,
    permanentDifferencesOndeLesLocalEducationSurchargeCalculator,
} from './calculators/concrete/permanent-differences.ts';
import {
    otherCurrentIncomeTaxItemsAdjustmentOfCurrentIncomeTaxFromDiscontinuedActivitiesCalculator,
    otherCurrentIncomeTaxItemsDomesticTopUpTaxCalculator,
    otherCurrentIncomeTaxItemsTopUpTaxCalculator,
    otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator,
    otherCurrentIncomeTaxItemsEffectOfTaxGroupTaxCreditCalculator,
    otherCurrentIncomeTaxItemsOtherCurrentTaxItemsCalculator,
    otherCurrentIncomeTaxItemsPermanentEstablishmentBranchTaxationCalculator,
    otherCurrentIncomeTaxItemsPriorYearAdjustmentsCalculator,
    otherCurrentIncomeTaxItemsTaxComputationAdjustmentsCalculator,
    otherCurrentIncomeTaxItemsTaxCreditsCalculator,
    otherCurrentIncomeTaxItemsTaxReassessmentCalculator,
    otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesOnInterestCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesOnReceivedDividendsCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesOnRoyaltiesCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesOtherCalculator,
    otherCurrentIncomeTaxItemsCapitalTaxCalculator,
    otherCurrentIncomeTaxItemsCurrentTaxChargeForeignCorporationCalculator,
    otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket1Calculator,
    otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket2Calculator,
    otherCurrentIncomeTaxItemsCvaeCalculator,
    otherCurrentIncomeTaxItemsEffectOfTaxGroupCalculator,
    otherCurrentIncomeTaxItemsEnergyLevyCalculator,
    otherCurrentIncomeTaxItemsIncomeTaxesAtReducedRatesCalculator,
    otherCurrentIncomeTaxItemsOtherPriorYearPaymentsCalculator,
    otherCurrentIncomeTaxItemsOtherPriorYearRefundsCalculator,
    otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTaxCalculator,
    otherCurrentIncomeTaxItemsTaxRefundsInCashCalculator,
    otherCurrentIncomeTaxItemsTopUpTax2Calculator,
    otherCurrentIncomeTaxItemsUncertainTaxPositionCalculator,
    otherCurrentIncomeTaxItemsWealthTaxCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesDividendsCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxesOtherRevenuesCalculator,
    otherCurrentIncomeTaxItemsDividendTaxationOtherThanWithholdingTaxesCalculator,
    otherCurrentIncomeTaxItemsArmsLengthAdjustmentCalculator,
    otherCurrentIncomeTaxItemsWithholdingOnDividendsCalculator,
    otherCurrentIncomeTaxItemsWithholdingTaxOtherTransactionsCalculator,
    otherCurrentIncomeTaxItemsDividendTaxationCalculator,
    otherCurrentIncomeTaxItemsTaxationEffectsOfExcludedGlCalculator,
    otherCurrentIncomeTaxItemsOtherTaxesClassifiedAsIncomeTaxesCalculator,
    otherCurrentIncomeTaxItemsStateTaxesCalculator,
    otherCurrentIncomeTaxItemsIncomeTaxesAtDifferentRateCalculator,
    otherCurrentIncomeTaxItemsOtherTaxBenefitsOrReceivablesCalculator,
    otherCurrentIncomeTaxItemsTaxContingenciesReservesCalculator,
    otherCurrentIncomeTaxItemsPaymentsExpensesInConsiderationOfTaxContingenciesCalculator,
    otherCurrentIncomeTaxItemsPriorYearCurrentIncomeTaxCalculator,
    otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTax2Calculator,
    otherCurrentIncomeTaxItemsTaxGroupEffectsCalculator,
    otherCurrentIncomeTaxItemsCfcTaxationCalculator,
    otherCurrentIncomeTaxItemsDeemedDistributionTaxCalculator,
    otherCurrentIncomeTaxItemsNonQualifyingRefundableTaxCreditsCalculator,
    otherCurrentIncomeTaxItemsQualifyingRefundableTaxCreditsCalculator,
    otherCurrentIncomeTaxItemsOthersForTaxProofCalculator,
    otherCurrentIncomeTaxItemsIncomeTaxMedicalPremiumsCalculator,
    otherCurrentIncomeTaxItemsOtherTaxAdjustmentCalculator, otherCurrentIncomeTaxCalculator
} from './calculators/concrete/other-current-income-tax-items.ts';
import {unrecognizedDtaInPackageCalculator} from './calculators/concrete/unrecognized-dta-in-package.ts';
import {
    unrecognizedOnTaxLossesAndTaxCreditsCalculator
} from './calculators/concrete/unrecognized-dta-on-tax-losses-and-tax-credits.ts';
import {otherDeferredTaxAdjustmentsCalculator} from './calculators/concrete/other-deferred-tax-adjustments.ts';
import {
    uncertainTaxPositionDeferredTaxesCalculator
} from './calculators/concrete/uncertain-tax-position-deferred-taxes.ts';
import {
    expiredLossesUnusedGrossEffectCalculator
} from './calculators/concrete/expired-losses-unused-gross-effect.ts';
import {priorYearAdjustmentCurrentCalculator} from './calculators/concrete/prior-year-adjustment-current.ts';
import {priorYearAdjustmentDeferredCalculator} from './calculators/concrete/prior-year-adjustment-deferred.ts';
import {otherRateCurrentCalculator} from './calculators/concrete/other-rate-current.ts';
import {otherRateDeferredCalculator} from './calculators/concrete/other-rate-deferred.ts';
import {changeInDtaTaxCreditCalculator} from './calculators/concrete/change-in-dta-tax-credits.ts';
import {effectOfChangesInTaxRateCalculator} from './calculators/concrete/effect-of-changes-in-tax-rate.ts';
import {
    effectOfDifferenceBetweenCurrentAndDeferredTaxRateCalculator
} from './calculators/concrete/effect-of-difference-between-current-and-deferred-tax-rate.ts';
import type { TFinNumber, TRate } from '../../std/std-types.ts';
import {
    currentTaxItemsFromTaxPackageCalculator
} from './calculators/concrete/current-tax-items-from-tax-package.ts';
import {
    deferredTaxesFromTaxPackageCalculator
} from './calculators/concrete/deferred-taxes-from-tax-package.ts';
import {
    type IDTXTaxBaseSegment,
    type TDTXTaxProofLine,
    type TDTXTaxProofParams,
    type IDTXTaxProofRateParams,
    type IDTXTaxProofRates,
    type IDTXTaxProofValues,
    type TTaxProofFlatValues,
    type ITaxProofDeltaInTax,
    type ITaxProofElements,
    type ITaxProofIncomeTax,
    type ITaxProofPBTImpact,
    type ITaxProofRate,
    type ITaxProofTaxation,
    type ITaxProofFlatIO,
    type ITaxProofIO,
    ETaxProofRate, type TMethod
} from './interface.ts';
import {Opposite, type TNumber, AEq0ThenBElseC, NullUndefinedUtils, Abs, Subtract, Multiply} from '@algonomia/ts-shared';
import type { TGroupSegments } from '@algonomia/ts-shared';
import {SegmentComparator} from '@algonomia/ts-shared';
import {
    incomeTransferredToOrFromTaxGroupCalculator
} from './calculators/concrete/income-transferred-to-or-from-the-tax-group.ts';
import {priorYearAdjustmentOtherCalculator} from './calculators/concrete/prior-year-adjustment-other.ts';
import {
    otherDirectDtFromTaxPackageCalculator
} from './calculators/concrete/other-direct-dt-from-tax-package.ts';
import {dtReportToDtxData} from '../deferred-tax/dt-report-to-dtx-data.ts';
import {
    adjustmentsOnIncomeTaxesAnticipatedTaxationOfDividendsCalculator, adjustmentsOnIncomeTaxesCalculator,
    adjustmentsOnIncomeTaxesLevelRelatedIncomeTaxContingenciesIas12Calculator,
    adjustmentsOnIncomeTaxesOtherCurrentTaxAdjustmentsCalculator,
    adjustmentsOnIncomeTaxesOtherDeferredTaxAdjustmentsCalculator
} from './calculators/concrete/adjustments-on-income-taxes.ts';
import {standardProfitBeforeTaxCalculator} from './calculators/concrete/standard-profit-before-tax.ts';

export class ComputeTaxProof {
    constructor(private _ruleMatcher: DTXDataRuleMatcher, private _params: TDTXTaxProofParams) {}

    compute(
        lines: TDTXData[],
        taxComputationIos: ITaxComputationIO[],
        deferredReportIos: IDeferredReportIO[],
        levelRelatedDeferredLines: IDeferredReportIO[]
    ): ITaxProofIO[] | ITaxProofFlatIO[] {
        const nonFlat = this._computeNonFlat(
            lines, taxComputationIos, deferredReportIos, levelRelatedDeferredLines
        );
        if (this._params.flat_result === true) {
            return nonFlat.map(x => ({...x, value: this._flatten(x.value)}));
        }
        return nonFlat;
    }

    private _computeNonFlat(
        lines: TDTXData[],
        taxComputationIos: ITaxComputationIO[],
        deferredReportIos: IDeferredReportIO[],
        levelRelatedDeferredLines: IDeferredReportIO[]
    ): ITaxProofIO[] {
        const taxProofIo: ITaxProofIO[] = [];
        const segments = new GrouperByGroupSegment().group(lines);

        const dtxTaxProofParams: IDTXTaxProofRateParams = {
            group_reference_rate_as_group: this._params.group_reference_rate_as_group,
            group_reference_rate_as_local: this._params.group_reference_rate_as_local
        }

        const method: TMethod = this._params.method ?? 'before tax';

        segments.forEach(segment => {
            const [entitySegmentation, lines] = segment;
            const taxProofRates: ITaxProofRate = this._getTaxRates(entitySegmentation);
            const taxComputationLines = this._getSegmentTaxComputationValues(taxComputationIos, entitySegmentation);
            const dtReportLines = this._getSegmentDeferredReportValues(deferredReportIos, entitySegmentation);
            const levelRelatedDeferredLinesAsDtxData = this._getDeferredValuesAsDtxData(levelRelatedDeferredLines, entitySegmentation);
            const augmentedLines = [...lines, ...levelRelatedDeferredLinesAsDtxData];

            const dtxTaxProofRates: IDTXTaxProofRates = {
                rates: taxProofRates
            }

            for (const coreNonCore of Object.values(EDTXCoreNonCore)) {
                const contribLevelLines: TDTXTaxProofLine[] = [];
                for (const contributionLevel of Object.values(EDTXContributionLevel)) {
                    const taxBaseSegment: IDTXTaxBaseSegment = {entity_segmentation: entitySegmentation, contribution_level: contributionLevel, core_non_core: coreNonCore};
                    const taxProofValues = this._getSegmentTaxProof(augmentedLines, taxComputationLines, dtReportLines, taxBaseSegment, taxProofRates, method);
                    if (this._checkIfEmpty(taxProofValues)) {
                        continue;
                    }
                    const taxProofLine: TDTXTaxProofLine = {
                        ...taxBaseSegment,
                        ...dtxTaxProofRates,
                        ...taxProofValues,
                        ...dtxTaxProofParams
                    };
                    taxProofIo.push({origin: lines, value: taxProofLine});
                    contribLevelLines.push(taxProofLine);
                }
                this._augmentWIthCrossContribLvlLines(contribLevelLines);
            }
        });

        return taxProofIo;
    }

    private _getSegmentDeferredReportValues(dtReportIos: IDeferredReportIO[], segment: TGroupSegments) {
        return dtReportIos.map(x => x.value).filter(x => SegmentComparator.equal(x.dtx_entity_segmentation, segment));
    }

    private _getSegmentTaxComputationValues(taxComputationIos: ITaxComputationIO[], segment: TGroupSegments) {
        return taxComputationIos.map(x => x.value).filter(x => SegmentComparator.equal(x.matched_entity_segmentation, segment));
    }

    private _getDeferredValuesAsDtxData(dtReportIos: IDeferredReportIO[], segment: TGroupSegments) {
        return dtReportIos.filter(
            x => SegmentComparator.equal(x.value.dtx_entity_segmentation, segment)
        ).map(x => dtReportToDtxData(x.value));
    }

    private _getTaxRates(groupSegment: TGroupSegments): ITaxProofRate {
        const groupTaxRate = DTXRateFetcher.getDTXTaxProofRate(groupSegment, this._ruleMatcher, ETaxProofRate.GROUP);
        const localTaxRate = DTXRateFetcher.getDTXTaxProofRate(groupSegment, this._ruleMatcher, ETaxProofRate.LOCAL);
        const referenceTaxRate = this._getReferenceRate(groupTaxRate, localTaxRate);
        return {local_tax_rate: localTaxRate, group_tax_rate: groupTaxRate, reference_tax_rate: referenceTaxRate};
    }

    private _getReferenceRate(rateGroup: TRate, rateLocal: TRate): TRate {
        if (NullUndefinedUtils.isNullOrUndefined(rateGroup)) {
            return rateLocal;
        }
        if (this._params.group_reference_rate_as_group === true || !this._params.group_reference_rate_as_local) {
            return rateGroup;
        }
        if (NullUndefinedUtils.isNullOrUndefined(rateLocal)) {
            return rateGroup;
        }
        return rateLocal;
    }

    private _getSegmentTaxProof(
        lines: TDTXData[], taxComputationLines: TDTXTaxComputationLine[], dtReportLines: TDTXDeferredTaxReportLine[],
        taxBaseSegment: IDTXTaxBaseSegment, taxProofRates: ITaxProofRate, method: TMethod
    ): IDTXTaxProofValues {
        const pbtImpact = this._getPbtImpact(lines, taxComputationLines, dtReportLines, taxBaseSegment, method);
        const taxation = this._getTaxation(pbtImpact.profit_before_tax, taxProofRates);
        const taxProofElements: ITaxProofElements = this._getTaxProofElements(
            lines, taxComputationLines, taxProofRates, taxBaseSegment
        );
        const calculatedTaxCharge = Sum.operate(
            taxation.theoretical_tax,
            taxation.impact_of_difference_between_group_and_local_tax_rate,
            this._sumTaxProofElements(taxProofElements)
        );
        const incomeTax = this._getIncomeTax(lines, taxComputationLines, taxBaseSegment);
        const unexplainedDifferences = Sum.operate(
            incomeTax.current_tax_items_from_tax_package,
            incomeTax.deferred_taxes_from_tax_package,
            Opposite.operate(calculatedTaxCharge)
        );
        const deltaInTax = this._getDeltaInTax(pbtImpact, incomeTax);

        return {
            pbt_impact: pbtImpact,
            taxation: taxation,
            tax_proof_element: taxProofElements,
            calculated_tax_charge: calculatedTaxCharge,
            income_tax: incomeTax,
            unexplained_differences: unexplainedDifferences,
            cross_contrib_values: {
                calculated_tax_charge_cleaned_from_realloc_gaap_and_core: undefined,
                unexplained_differences_cleaned_from_realloc_gaap_and_core: undefined
            },
            delta_in_tax: deltaInTax
        }
    }

    private _getPbtImpact(lines: TDTXData[], taxComputationLines: TDTXTaxComputationLine[], dtReportLines: TDTXDeferredTaxReportLine[], taxBaseSegment: IDTXTaxBaseSegment, method: TMethod): ITaxProofPBTImpact {
        const netProfitAfterTax = netProfitAfterTaxCalculator.execute(lines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core, this._ruleMatcher);
        const currentTaxItemsUnderSelectedGaap = currentTaxItemsUnderSelectedGaapCalculator.execute(lines, taxComputationLines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core);
        const deferredTaxesUnderSelectedGaap = deferredTaxesUnderSelectedGaapCalculator.execute(dtReportLines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core);
        let profitBeforeTax: TNumber;
        if (method === 'net equity') {
            const sumTaxes = Sum.operate(currentTaxItemsUnderSelectedGaap, deferredTaxesUnderSelectedGaap);
            profitBeforeTax = Sum.operate(netProfitAfterTax, Opposite.operate(sumTaxes));
        } else {
            profitBeforeTax = standardProfitBeforeTaxCalculator.execute(lines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core)
        }

        return {net_profit_after_tax: netProfitAfterTax, current_tax_items_under_selected_gaap: currentTaxItemsUnderSelectedGaap, deferred_taxes_under_selected_gaap: deferredTaxesUnderSelectedGaap, profit_before_tax: profitBeforeTax};
    }

    private _getTaxation(pbt: TNumber, taxProofRates: ITaxProofRate): ITaxProofTaxation {
        const theoreticalTax = Multiply.operate(-Number(taxProofRates.reference_tax_rate), pbt);

        // Multiply treats null and undefined alike
        const localTax = Multiply.operate(taxProofRates.local_tax_rate ?? undefined, pbt);
        const impactOfDifferenceBetweenGroupAndLocalTaxRate = Opposite.operate(Sum.operate(theoreticalTax, localTax));

        return {theoretical_tax: theoreticalTax, impact_of_difference_between_group_and_local_tax_rate: impactOfDifferenceBetweenGroupAndLocalTaxRate};
    }

    private _getTaxProofElements(lines: TDTXData[], taxComputationLines: TDTXTaxComputationLine[], taxProofRates: ITaxProofRate, taxBaseSegment: IDTXTaxBaseSegment): ITaxProofElements {
        const contributionLevel = taxBaseSegment.contribution_level;
        const coreNonCore = taxBaseSegment.core_non_core;
        const localRate = taxProofRates.local_tax_rate;

        return {
            permanent_differences: {
                total: permanentDifferencesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                other_temporary_differences: {
                    total: permanentDifferencesPrimaryOtherTemporaryDifferencesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    rebates_clawback_spending_review: permanentDifferencesRebatesClawbackSpendingReviewCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                reclassification_accounting_or_tax: {
                    total: permanentDifferencesPrimaryReclassificationAccountingOrTaxCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    r_and_d_tax_credit: permanentDifferencesRAndDTaxCreditCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    provision_on_r_and_d_tax_credit: permanentDifferencesProvisionOnRAndDTaxCreditCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_reclassification: permanentDifferencesOtherReclassificationCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                intangible_and_tangible_assets: {
                    total: permanentDifferencesPrimaryIntangibleAndTangibleAssetsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    non_deductible_goodwill_amortization: permanentDifferencesNonDeductibleGoodwillAmortizationCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_intangible_and_tangible_assets: permanentDifferencesOtherIntangibleAndTangibleAssetsCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                employees: {
                    total: permanentDifferencesPrimaryEmployeesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    lti_share_based_payment_ifrs_2: permanentDifferencesLtiShareBasedPaymentIfrs2Calculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    cars_expenses: permanentDifferencesCarsExpensesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    meals_and_entertainment: permanentDifferencesMealsAndEntertainmentCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                non_deductible_taxes: {
                    total: permanentDifferencesPrimaryNonDeductibleTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    pharmaceutical_taxes: permanentDifferencesPharmaceuticalTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_taxes: permanentDifferencesOtherTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                other_permanent_differences: {
                    total: permanentDifferencesPrimaryOtherPermanentDifferencesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    tax_incentives: permanentDifferencesTaxIncentivesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    sponsorship_expenses: permanentDifferencesSponsorshipExpensesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    taxable_result_at_reduced_rate: permanentDifferencesTaxableResultAtReducedRateCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    fines_and_penalties: permanentDifferencesFinesAndPenaltiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_permanent_differences: permanentDifferencesOtherPermanentDifferencesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    non_deductible_tax_reserves: permanentDifferencesNonDeductibleTaxReservesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    permanent_establishment_branch_result: permanentDifferencesPermanentEstablishmentBranchResultCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    conso_entries_only: permanentDifferencesConsoEntriesOnlyCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                permanent_financial_items: {
                    total: permanentDifferencesPrimaryPermanentFinancialItemsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    dividends_received: permanentDifferencesDividendsReceivedCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    taxable_portion_of_dividends: permanentDifferencesTaxablePortionOfDividendsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    non_deductible_financial_interests_perm: permanentDifferencesNonDeductibleFinancialInterestsPermCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    impairment_of_shares: permanentDifferencesImpairmentOfSharesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    gain_or_loss_on_shares_disposal: permanentDifferencesGainOrLossOnSharesDisposalCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    non_taxable_capital_gains_on_participation_shares: permanentDifferencesNonTaxableCapitalGainsOnParticipationSharesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    flow_through_entity_transfer_to_parent: permanentDifferencesFlowThroughEntityTransferToParentCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_financial_items: permanentDifferencesOtherFinancialItemsCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                dividendes: {
                    total: permanentDifferencesPrimaryDividendesCalculator.execute(lines, contributionLevel, coreNonCore, localRate)
                },
                fines_and_penalties: {
                    total: permanentDifferencesPrimaryFinesAndPenaltiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                realized_gains_or_losses_on_equity_investment: {
                    total: permanentDifferencesPrimaryRealizedGainsOrLossesOnEquityInvestmentCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                financial_expenses: {
                    total: permanentDifferencesPrimaryFinancialExpensesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                flow_through_entity_transfer_to_parents: {
                    total: permanentDifferencesPrimaryFlowThroughEntityTransferToParentsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                parent_pick_up_of_revenue_in_flow_through_entity: {
                    total: permanentDifferencesPrimaryParentPickUpOfRevenueInFlowThroughEntityCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                tax_credits: {
                    total: permanentDifferencesPrimaryTaxCreditsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                cvae_france_only: {
                    total: permanentDifferencesPrimaryCvaeFranceOnlyCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                impairment_charge_reversal_for_which_no_tax_relief_is_available: {
                    total: permanentDifferencesPrimaryImpairmentChargeReversalForWhichNoTaxReliefIsAvailableCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                income_taxed_at_reduced_rate: {
                    total: permanentDifferencesPrimaryIncomeTaxedAtReducedRateCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                dividend_received: {
                    total: permanentDifferencesPrimaryDividendReceivedCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    dividend_received: permanentDifferencesDrDividendReceivedCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    dividend_received_taxable_portion: permanentDifferencesDrDividendReceivedTaxablePortionCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                equity_investments_and_securities: {
                    total: permanentDifferencesPrimaryEquityInvestmentsAndSecuritiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    elimination_of_equity_investments: permanentDifferencesEliminationOfEquityInvestmentsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    own_shares_taxable_gain_or_loss: permanentDifferencesOwnSharesTaxableGainOrLossCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_capital_gains_and_losses_on_securities: permanentDifferencesOtherCapitalGainsAndLossesOnSecuritiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_capital_gains_and_losses_on_equity_investments: permanentDifferencesOtherCapitalGainsAndLossesOnEquityInvestmentsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    impairment_on_securities: permanentDifferencesImpairmentOnSecuritiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    elimination_of_securities_impairment: permanentDifferencesEliminationOfSecuritiesImpairmentCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                non_deductible_expenses_and_non_taxable_income: {
                    total: permanentDifferencesPrimaryNonDeductibleExpensesAndNonTaxableIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    entertainment_expenses: permanentDifferencesNdeEntertainmentExpensesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    charitable_contributions: permanentDifferencesNdeCharitableContributionsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_non_deductible_expenses: permanentDifferencesNdeOtherNonDeductibleExpensesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_non_taxable_income: permanentDifferencesNdeOtherNonTaxableIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    provision_for_tax_risk_not_income_taxes: permanentDifferencesNdeProvisionForTaxRiskCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    penalties: permanentDifferencesNdePenaltiesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    meals_and_entertainment: permanentDifferencesNdeMealsAndEntertainmentCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    interest_income: permanentDifferencesNdeInterestIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                goodwill: {
                    total: permanentDifferencesPrimaryGoodwillCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    goodwill_ppa: permanentDifferencesGoodwillPpaCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    goodwill_other_adjustments: permanentDifferencesGoodwillOtherAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                perm_flow_through_entity_transfer_to_parent: {
                    total: permanentDifferencesPrimaryPermFlowThroughEntityTransferToParentCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    perm_flow_through_entity_transfer_to_parent: permanentDifferencesPermFlowThroughEntityTransferToParentSubCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                perm_parent_pick_up_of_revenue_in_flow_through_entity: {
                    total: permanentDifferencesPrimaryPermParentPickUpOfRevenueInFlowThroughEntityCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    perm_parent_pick_up_of_revenue_in_flow_through_entity: permanentDifferencesPermParentPickUpOfRevenueInFlowThroughEntitySubCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                },
                other_non_deductible_expenses_non_taxable_income: {
                    total: permanentDifferencesPrimaryOtherNonDeductibleExpensesNonTaxableIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    own_shares: permanentDifferencesOndeOwnSharesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    hybrid_bond: permanentDifferencesOndeHybridBondCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    reclassification_from_pl_to_equity_with_current_tax_impact: permanentDifferencesOndeReclassificationFromPlToEquityCalculator.execute(
                        lines, contributionLevel, coreNonCore, localRate
                    ),
                    other: permanentDifferencesOndeOtherCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    fdii: permanentDifferencesOndeFdiiCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    withholding_gross_up: permanentDifferencesOndeWithholdingGrossUpCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    foreign_taxes: permanentDifferencesOndeForeignTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    royalty_addback: permanentDifferencesOndeRoyaltyAddbackCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    company_car_taxes: permanentDifferencesOndeCompanyCarTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    grant_income: permanentDifferencesOndeGrantIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    investment_income: permanentDifferencesOndeInvestmentIncomeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    pensions_paid: permanentDifferencesOndePensionsPaidCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    non_deductible_depreciation_on_company_vehicles: permanentDifferencesOndeNonDeductibleDepreciationOnCompanyVehiclesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    donations: permanentDifferencesOndeDonationsCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    withholding: permanentDifferencesOndeWithholdingCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    tax_provision: permanentDifferencesOndeTaxProvisionCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    other_taxes: permanentDifferencesOndeOtherTaxesCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    es_education_surcharge: permanentDifferencesOndeEsEducationSurchargeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                    les_local_education_surcharge: permanentDifferencesOndeLesLocalEducationSurchargeCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
                }
            },
            income_transferred_to_or_from_the_tax_group: incomeTransferredToOrFromTaxGroupCalculator.execute(lines, contributionLevel, coreNonCore, localRate),
            other_current_income_tax_items: {
                total: otherCurrentIncomeTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                effect_of_tax_group_income_tax: otherCurrentIncomeTaxItemsEffectOfTaxGroupIncomeTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                effect_of_tax_group_tax_credit: otherCurrentIncomeTaxItemsEffectOfTaxGroupTaxCreditCalculator.execute(lines, contributionLevel, coreNonCore),
                permanent_establishment_branch_taxation: otherCurrentIncomeTaxItemsPermanentEstablishmentBranchTaxationCalculator.execute(lines, contributionLevel, coreNonCore),
                prior_year_adjustments: otherCurrentIncomeTaxItemsPriorYearAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore),
                other_current_tax_items: otherCurrentIncomeTaxItemsOtherCurrentTaxItemsCalculator.execute(lines, contributionLevel, coreNonCore),
                tax_computation_adjustments: otherCurrentIncomeTaxItemsTaxComputationAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore),
                tax_credits: otherCurrentIncomeTaxItemsTaxCreditsCalculator.execute(lines, contributionLevel, coreNonCore),
                variation_of_reserves_for_tax_contingencies: otherCurrentIncomeTaxItemsVariationOfReservesForTaxContingenciesCalculator.execute(lines, contributionLevel, coreNonCore),
                tax_reassessment: otherCurrentIncomeTaxItemsTaxReassessmentCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_taxes_on_royalties: otherCurrentIncomeTaxItemsWithholdingTaxesOnRoyaltiesCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_taxes_on_interest: otherCurrentIncomeTaxItemsWithholdingTaxesOnInterestCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_taxes_on_received_dividends: otherCurrentIncomeTaxItemsWithholdingTaxesOnReceivedDividendsCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_taxes_other: otherCurrentIncomeTaxItemsWithholdingTaxesOtherCalculator.execute(lines, contributionLevel, coreNonCore),
                adjustment_of_current_income_tax_from_discontinued_activities: otherCurrentIncomeTaxItemsAdjustmentOfCurrentIncomeTaxFromDiscontinuedActivitiesCalculator.execute(lines, contributionLevel, coreNonCore),
                domestic_top_up_tax: otherCurrentIncomeTaxItemsDomesticTopUpTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                top_up_tax: otherCurrentIncomeTaxItemsTopUpTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                arms_length_adjustment: otherCurrentIncomeTaxItemsArmsLengthAdjustmentCalculator.execute(lines, contributionLevel, coreNonCore),
                capital_tax: otherCurrentIncomeTaxItemsCapitalTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                current_tax_charge_foreign_corporation: otherCurrentIncomeTaxItemsCurrentTaxChargeForeignCorporationCalculator.execute(lines, contributionLevel, coreNonCore),
                current_tax_true_up_for_separate_basket_1: otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket1Calculator.execute(lines, contributionLevel, coreNonCore),
                current_tax_true_up_for_separate_basket_2: otherCurrentIncomeTaxItemsCurrentTaxTrueUpForSeparateBasket2Calculator.execute(lines, contributionLevel, coreNonCore),
                cvae: otherCurrentIncomeTaxItemsCvaeCalculator.execute(lines, contributionLevel, coreNonCore),
                dividend_taxation_other_than_withholding_taxes: otherCurrentIncomeTaxItemsDividendTaxationOtherThanWithholdingTaxesCalculator.execute(lines, contributionLevel, coreNonCore),
                effect_of_tax_group: otherCurrentIncomeTaxItemsEffectOfTaxGroupCalculator.execute(lines, contributionLevel, coreNonCore),
                energy_levy: otherCurrentIncomeTaxItemsEnergyLevyCalculator.execute(lines, contributionLevel, coreNonCore),
                income_taxes_at_reduced_rates: otherCurrentIncomeTaxItemsIncomeTaxesAtReducedRatesCalculator.execute(lines, contributionLevel, coreNonCore),
                other_prior_year_payments: otherCurrentIncomeTaxItemsOtherPriorYearPaymentsCalculator.execute(lines, contributionLevel, coreNonCore),
                other_prior_year_refunds: otherCurrentIncomeTaxItemsOtherPriorYearRefundsCalculator.execute(lines, contributionLevel, coreNonCore),
                qualifying_domestic_minimum_top_up_tax: otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                tax_refunds_in_cash: otherCurrentIncomeTaxItemsTaxRefundsInCashCalculator.execute(lines, contributionLevel, coreNonCore),
                top_up_tax_2: otherCurrentIncomeTaxItemsTopUpTax2Calculator.execute(lines, contributionLevel, coreNonCore),
                uncertain_tax_position: otherCurrentIncomeTaxItemsUncertainTaxPositionCalculator.execute(lines, contributionLevel, coreNonCore),
                wealth_tax: otherCurrentIncomeTaxItemsWealthTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                items_withholding_taxes_dividends: otherCurrentIncomeTaxItemsWithholdingTaxesDividendsCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_taxes_other_revenues: otherCurrentIncomeTaxItemsWithholdingTaxesOtherRevenuesCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_on_dividends: otherCurrentIncomeTaxItemsWithholdingOnDividendsCalculator.execute(lines, contributionLevel, coreNonCore),
                withholding_tax_other_transactions: otherCurrentIncomeTaxItemsWithholdingTaxOtherTransactionsCalculator.execute(lines, contributionLevel, coreNonCore),
                dividend_taxation: otherCurrentIncomeTaxItemsDividendTaxationCalculator.execute(lines, contributionLevel, coreNonCore),
                taxation_effects_of_excluded_gl: otherCurrentIncomeTaxItemsTaxationEffectsOfExcludedGlCalculator.execute(lines, contributionLevel, coreNonCore),
                other_taxes_classified_as_income_taxes: otherCurrentIncomeTaxItemsOtherTaxesClassifiedAsIncomeTaxesCalculator.execute(lines, contributionLevel, coreNonCore),
                state_taxes: otherCurrentIncomeTaxItemsStateTaxesCalculator.execute(lines, contributionLevel, coreNonCore),
                income_taxes_at_different_rate: otherCurrentIncomeTaxItemsIncomeTaxesAtDifferentRateCalculator.execute(lines, contributionLevel, coreNonCore),
                other_tax_benefits_or_receivables: otherCurrentIncomeTaxItemsOtherTaxBenefitsOrReceivablesCalculator.execute(lines, contributionLevel, coreNonCore),
                tax_contingencies_reserves: otherCurrentIncomeTaxItemsTaxContingenciesReservesCalculator.execute(lines, contributionLevel, coreNonCore),
                payments_expenses_in_consideration_of_tax_contingencies: otherCurrentIncomeTaxItemsPaymentsExpensesInConsiderationOfTaxContingenciesCalculator.execute(lines, contributionLevel, coreNonCore),
                prior_year_current_income_tax: otherCurrentIncomeTaxItemsPriorYearCurrentIncomeTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                qualifying_domestic_minimum_top_up_tax_2: otherCurrentIncomeTaxItemsQualifyingDomesticMinimumTopUpTax2Calculator.execute(lines, contributionLevel, coreNonCore),
                tax_group_effects: otherCurrentIncomeTaxItemsTaxGroupEffectsCalculator.execute(lines, contributionLevel, coreNonCore),
                cfc_taxation: otherCurrentIncomeTaxItemsCfcTaxationCalculator.execute(lines, contributionLevel, coreNonCore),
                deemed_distribution_tax: otherCurrentIncomeTaxItemsDeemedDistributionTaxCalculator.execute(lines, contributionLevel, coreNonCore),
                non_qualifying_refundable_tax_credits: otherCurrentIncomeTaxItemsNonQualifyingRefundableTaxCreditsCalculator.execute(lines, contributionLevel, coreNonCore),
                qualifying_refundable_tax_credits: otherCurrentIncomeTaxItemsQualifyingRefundableTaxCreditsCalculator.execute(lines, contributionLevel, coreNonCore),
                others_for_tax_proof: otherCurrentIncomeTaxItemsOthersForTaxProofCalculator.execute(lines, contributionLevel, coreNonCore),
                income_tax_medical_premiums: otherCurrentIncomeTaxItemsIncomeTaxMedicalPremiumsCalculator.execute(lines, contributionLevel, coreNonCore),
                other_tax_adjustment: otherCurrentIncomeTaxItemsOtherTaxAdjustmentCalculator.execute(lines, contributionLevel, coreNonCore)
            },
            adjustments_on_income_taxes: {
                total: adjustmentsOnIncomeTaxesCalculator.execute(lines, contributionLevel, coreNonCore),
                anticipated_taxation_of_dividends: adjustmentsOnIncomeTaxesAnticipatedTaxationOfDividendsCalculator.execute(lines, contributionLevel, coreNonCore),
                other_deferred_tax_adjustments: adjustmentsOnIncomeTaxesOtherDeferredTaxAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore),
                level_related_income_tax_contingencies_ias_12: adjustmentsOnIncomeTaxesLevelRelatedIncomeTaxContingenciesIas12Calculator.execute(lines, contributionLevel, coreNonCore),
                other_current_tax_adjustments: adjustmentsOnIncomeTaxesOtherCurrentTaxAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore),
            },
            unrecognized_dta: {
                unrecognized_dta_in_package: unrecognizedDtaInPackageCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
                unrecognition_of_dta_on_tax_losses_and_tax_credits: unrecognizedOnTaxLossesAndTaxCreditsCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher)
            },
            direct_deferred_tax_adjustments: {
                uncertain_tax_position_deferred_taxes: uncertainTaxPositionDeferredTaxesCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
                other_deferred_tax_adjustments: otherDeferredTaxAdjustmentsCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
                other_direct_dt_from_tax_package: otherDirectDtFromTaxPackageCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher)
            },
            expired_losses_unused_gross_effect: expiredLossesUnusedGrossEffectCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            prior_year_adjustment_current: priorYearAdjustmentCurrentCalculator.execute(lines, taxComputationLines, contributionLevel, coreNonCore, this._ruleMatcher),
            prior_year_adjustment_deferred: priorYearAdjustmentDeferredCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            prior_year_adjustment_other: priorYearAdjustmentOtherCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            other_rate_current: otherRateCurrentCalculator.execute(lines, taxComputationLines, contributionLevel, coreNonCore, this._ruleMatcher),
            other_rate_deferred: otherRateDeferredCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            change_in_dta_tax_credits: changeInDtaTaxCreditCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            effect_of_change_in_tax_rate: effectOfChangesInTaxRateCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
            effect_of_difference_between_current_and_deferred_tax_rate: effectOfDifferenceBetweenCurrentAndDeferredTaxRateCalculator.execute(lines, contributionLevel, coreNonCore, this._ruleMatcher),
        } as ITaxProofElements
    }

    private _sumTaxProofElements(taxProofElements: ITaxProofElements): TFinNumber {
        const accumulate = (x: object): TNumber => {
            if (Object.hasOwn(x, 'total')) {
                return (x as {total: TNumber}).total;
            }
            let accumulator: TNumber = undefined;
            Object.values(x).forEach(v => {
                if (typeof v === 'number' || (_isPlainObject(v) && Object.hasOwn(v, 'value'))) {
                    accumulator = Sum.operate(accumulator, v as TNumber);
                } else if (_isPlainObject(v)) {
                    accumulator = Sum.operate(accumulator, accumulate(v));
                }
            });
            return accumulator;
        };
        return accumulate(taxProofElements);
    }

    private _getIncomeTax(lines: TDTXData[], taxComputationLines: TDTXTaxComputationLine[], taxBaseSegment: IDTXTaxBaseSegment): ITaxProofIncomeTax {
        const currentTaxItemsFromTaxPackage = currentTaxItemsFromTaxPackageCalculator.execute(lines, taxComputationLines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core, this._ruleMatcher);
        const deferredTaxesFromTaxPackage = deferredTaxesFromTaxPackageCalculator.execute(lines, taxBaseSegment.contribution_level, taxBaseSegment.core_non_core, this._ruleMatcher);
        return {current_tax_items_from_tax_package: currentTaxItemsFromTaxPackage, deferred_taxes_from_tax_package: deferredTaxesFromTaxPackage};
    }

    private _getDeltaInTax(pbtImpact: ITaxProofPBTImpact, incomeTax: ITaxProofIncomeTax): ITaxProofDeltaInTax {
        const currentTaxItems = Sum.operate(
                pbtImpact.current_tax_items_under_selected_gaap,
                Opposite.operate(incomeTax.current_tax_items_from_tax_package)
            );
        const deferredTaxItems = Sum.operate(
            pbtImpact.deferred_taxes_under_selected_gaap,
            Opposite.operate(incomeTax.deferred_taxes_from_tax_package)
        );

        return {current_tax_items: currentTaxItems, deferred_tax_items: deferredTaxItems}
    }

    private _augmentWIthCrossContribLvlLines(contribLevelLines: TDTXTaxProofLine[]) {
        const absSumUnexplained = Abs.operate(
            Sum.operate(...contribLevelLines.map(x => x.unexplained_differences))
        );
        for (const line of contribLevelLines) {
            const diffUnexplained = Subtract.operate(absSumUnexplained, line.unexplained_differences);
            line.cross_contrib_values.calculated_tax_charge_cleaned_from_realloc_gaap_and_core =
                AEq0ThenBElseC.operate(diffUnexplained, Sum.operate(line.unexplained_differences, line.calculated_tax_charge), 0);
            line.cross_contrib_values.unexplained_differences_cleaned_from_realloc_gaap_and_core =
                AEq0ThenBElseC.operate(diffUnexplained, 0, line.unexplained_differences);
        }
    }

    private _flatten(object: TDTXTaxProofLine, keyJoiner = '_'): TTaxProofFlatValues {
        const result: TTaxProofFlatValues = {};
        const goDeep = (x: unknown, cumulatedKey = ''): void => {
            if (_isPlainObject(x) && !Object.hasOwn(x, 'value')) {
                Object.keys(x).forEach((key) => {
                    if (key === 'total') {
                        goDeep(x[key], cumulatedKey);
                    } else {
                        const nextCumulatedKey = [cumulatedKey, key].filter(x => !!x).join(keyJoiner);
                        goDeep(x[key], nextCumulatedKey);
                    }
                });
            } else {
                result[cumulatedKey] = x;
            }
        };
        goDeep(object);
        return result;
    }

    private _checkIfEmpty(object: IDTXTaxProofValues): boolean {
        const _isEmpty = (x: unknown): boolean => {
            if (_isPlainObject(x) && !Object.hasOwn(x, 'value')) {
                return Object.keys(x).every(key => _isEmpty(x[key]));
            } else if (_isPlainObject(x)) {
                return NullUndefinedUtils.isNullOrUndefined(x['value']);
            } else {
                return NullUndefinedUtils.isNullOrUndefined(x);
            }
        };
        return _isEmpty(object);
    }
}

// plain object literals only (not arrays, not class instances)
function _isPlainObject(x: unknown): x is Record<string, unknown> {
    return (x as {constructor?: unknown} | null | undefined)?.constructor === Object;
}
