import { Request } from "express";
import { PaymentNaturePeriod } from "./station-payments.service";
import {
  toNumberValue,
  toStringValue,
} from "../../common/helpers/formatter.helper";


export interface PaymentNature {
  natureId: number;
  amount: number;
  period: PaymentNaturePeriod;
}

export function validateCreateStationPaymentPayload(req: Request):
  | false
  | {
      stationId: number;
      paymentModeId: number;
      date: Date;
      paymentStateDocument: Express.Multer.File;
      paymentReceiptDocument: Express.Multer.File;
      natures: PaymentNature[];
    } {
  const files = req.files as Record<string, Express.Multer.File[] | undefined>;
  const stateDocument = files["payment-state"][0];
  const receiptDocument = files["payment-receipt"][0];

  if (
    !req.body.stationId ||
    !req.body.paymentModeId ||
    !req.body.date ||
    !stateDocument ||
    !receiptDocument ||
    !req.body.natures
  ) {
    return false;
  }

  return {
    stationId: toNumberValue(req.body.stationId),
    paymentModeId: toNumberValue(req.body.paymentModeId),
    date: new Date(toStringValue(req.body.date)),
    paymentStateDocument: stateDocument,
    paymentReceiptDocument: receiptDocument,
    natures: req.body.natures.map(
      (nature: {
        natureId: number;
        amount: number;
        period: PaymentNaturePeriod;
      }) => ({
        natureId: toNumberValue(nature.natureId),
        amount: toNumberValue(nature.amount),
        period: toStringValue(nature.period),
      })
    ),
  };
}

export function validatePaymentNature(nature: PaymentNature): false | PaymentNature {
  if (!nature.natureId || !nature.amount || !nature.period) {
    return false;
  }
  return {
    natureId: toNumberValue(nature.natureId),
    amount: toNumberValue(nature.amount),
    period: toStringValue<PaymentNaturePeriod>(nature.period),
  };
}

export function isValidNaturePeriod(period: string): period is PaymentNaturePeriod {
  return ["previous", "current", "prior"].includes(period);
}