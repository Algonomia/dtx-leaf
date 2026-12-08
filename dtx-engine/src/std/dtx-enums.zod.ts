import { z } from "zod";
import {
  EDTXPeriod,
  EExpiration,
  EBasket,
  ENature,
  ETaxRateMultiplication,
  EDTXStep,
  EDTXSign, EAlternate, ETypeOfDifference, EDTXContributionLevel,
  EDTXCoreNonCore,
} from './dtx-enums.ts';

export const dTXPeriodSchema = z.enum(EDTXPeriod);

export const expirationSchema = z.enum(EExpiration);

export const basketSchema = z.enum(EBasket);

export const natureSchema = z.enum(ENature);

export const taxRateMultiplicationSchema = z.enum(ETaxRateMultiplication);

export const dTXStepSchema = z.enum(EDTXStep);

export const dTXSignSchema = z.enum(EDTXSign);

export const alternateSchema = z.enum(EAlternate);

export const typeOfDifferenceSchema = z.enum(ETypeOfDifference);

export const dTXContributionLevelSchema = z.enum(EDTXContributionLevel);

export const dTXCoreNonCoreSchema = z.enum(EDTXCoreNonCore);
