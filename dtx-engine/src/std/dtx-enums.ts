export enum EDTXPeriod {OPENING = 'opening', CURRENT = 'current', CLOSING = 'closing'}

export enum EExpiration {
    NA = 'n.a.',
    EXPIRING_0 = 'expiring in y',
    EXPIRING_1 = 'expiring in y+1',
    EXPIRING_2 = 'expiring in y+2',
    EXPIRING_3 = 'expiring in y+3',
    EXPIRING_4 = 'expiring in y+4',
    EXPIRING_5 = 'expiring in y+5',
    EXPIRING_5_MORE = 'expiring in over y+ 5',
    UNLIMITED = 'unlimited',
    EXPIRED = 'expired'
}

export enum EBasket {
    STANDARD = 'standard', OTHER_RATE = 'other rate'
}

export enum ENature {
    Base = 'base', Tax = 'tax'
}

export enum ETaxRateMultiplication {
    DEFERRED_RATE = 'x relevant deferred tax rate', DEFERRED_RATE_CONSO = 'x relevant deferred tax rate conso', CURRENT_RATE = 'x current tax rate', NA = 'n.a.'
}

export enum EDTXStep {
    REPORTING_TO_SEPARATE = 'reporting to separate', SEPARATE_TO_CONTRIBUTION = 'separate to contribution',
    REPORTING_TO_LOCAL = 'reporting to local', LOCAL_TO_TAX_STANDARD_RATE = 'local to tax - standard rate', TAX_LOSSES_AND_TAX_CREDITS = 'tax losses and tax credits',
    LOCAL_TO_TAX_OTHER_RATE = 'local to tax - other rate',
    SEPARATE_TO_REPORTING = 'separate to reporting', CONTRIBUTION_TO_SEPARATE = 'contribution to separate'
}

export enum EDTXSign {
    Positive = 'positive', Negative = 'negative'
}

export enum EAlternate {
    NET_EQUITY_UNDER_GROUP_GAAP = 'net equity under group gaap',
    NET_EQUITY_UNDER_LOCAL_GAAP = 'net equity under local gaap',
    NET_EQUITY_UNDER_SEPARATE_GAAP = 'net equity under separate gaap',
    NET_EQUITY_FROM_FINANCIAL_REPORTING = 'net equity from financial reporting',
    SEPARATE_TO_REPORTING_ADJUSTMENTS = 'separate to reporting adjustments',
    NET_TAXABLE_INCOME_OTHER_RATE = 'net taxable income - other rate',
    NET_TAXABLE_INCOME = 'net taxable income',
    LOCAL_TO_TAX_ADJUSTMENTS = 'local to tax adjustments',
    ADJUSTMENTS = 'adjustments',
    NA = 'n.a.'
}

export enum ETypeOfDifference {
    NET_EQUITY = 'net equity',
    CIT_CANCELLATIONS = 'cit cancellations',
    COMPUTED_CURRENT_CIT = 'computed current cit',
    DIRECT_DEFERRED_TAX_ADJUSTMENTS = 'direct deferred tax adjustments',
    OTHER_ADJUSTMENT = 'other adjustment',
    OTHER_CURRENT_INCOME_TAX_ITEMS = 'other current income tax items',
    TEMPORARY_DIFFERENCES = 'temporary differences',
    TAX_LOSSES_AND_TAX_CREDITS = 'tax losses and tax credits',
    PERMANENT_DIFFERENCES = 'permanent differences',
    UNRECOGNIZED_DTA = 'unrecognized dta',
    ADJUSTMENTS_ON_INCOME_TAXES = 'adjustments on income taxes',
    CHECKS_AND_CONTROLS = 'checks and controls',
    NA = 'n.a.'
}

export enum EPrimaryAccount {
    NET_EQUITY = 'Net equity',
    CANCELLATION_OF_INCOME_TAX_IN_REPORTING = 'cancellation of income tax (current + deferred) in reporting',
    INTANGIBLE_ASSETS = 'intangible assets',
    TANGIBLE_ASSETS = 'tangible assets',
    WORKING_CAPITAL = 'working capital',
    RESERVES_EMPLOYEES = 'reserves employees',
    OTHER_TEMPORARY_DIFFERENCES = 'other temporary differences',
    TEMPORARY_FINANCIAL_ITEMS = 'temporary financial items',
    RECLASSIFICATION_ACCOUNTING_OR_TAX = 'reclassification accounting or tax',
    PERMANENT_DIFFERENCES = 'permanent differences',
    PERMANENT_FINANCIAL_ITEMS = 'permanent financial items',
    INCOME_TAX = 'income tax',
    DEFERRED_INCOME_TAX = 'deferred income tax',
    CURRENT_INCOME_TAX = 'current income tax',
    OTHER_ADJUSTMENT = 'other adjustment',
    TAX_LOSSES_AND_TAX_CREDITS = 'tax losses and tax credits',
    UNRECOGNIZED_DTA = 'unrecognized dta',
    OTHER_CURRENT_INCOME_TAX_ITEMS = 'other current income tax items',
    COMPUTED_CURRENT_CIT = 'computed current cit'
}

export enum EDTXContributionLevel {
    Local = 'Local', Reporting = 'Reporting', Separate = 'Separate', Contribution = 'Contribution'
}

export enum EDTXCoreNonCore {
    Core = 'Core', NonCore = 'NonCore'
}
