import { ZNumber } from '@algonomia/ts-shared';
import { z } from "zod";

export const between0and1Schema = z.number();
export const finNumberSchema = ZNumber;
