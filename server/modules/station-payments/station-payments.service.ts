import {
  toNumberValue,
  toStringValue,
} from "../../common/helpers/formatter.helper";
import appDatasource from "../../common/database/app-datasource";
import mediaStorageService from "../media/media-storage.service";
import idGeneratorService from "../../common/database/id-generator";
import {
  StationPaymentNaturesEntity,
  StationPaymentsEntity,
} from "./station-payments.model";
import { StationEntity } from "../station/station.model";
import { PaymentModeEntity } from "../payment-mode/payment-mode.model";
import { PaymentNatureEntity } from "../payment-nature/payment-nature.model";

/**
 * Payment nature period
 * previous: previous fiscal year
 * current: current fiscal year
 * prior: prior fiscal year
 */
export type PaymentNaturePeriod = "previous" | "current" | "prior";

export interface StationPayment {
  id: string;
  station: {
    code: string;
    name: string;
  };
  modeName: string;
  date: string;
  natures: {
    name: string;
    amount: number;
    period: PaymentNaturePeriod;
  }[];
  totalAmount: number;
}

export class StationPaymentsService {
  async create({
    stationId,
    paymentModeId,
    date,
    paymentStateDocument,
    paymentReceiptDocument,
    natures,
  }: {
    stationId: number;
    paymentModeId: number;
    date: Date;
    paymentStateDocument: Express.Multer.File;
    paymentReceiptDocument: Express.Multer.File;
    natures: {
      natureId: number;
      amount: number;
      period: PaymentNaturePeriod;
    }[];
  }) {
    const stateMediaUid = await mediaStorageService.save(paymentStateDocument);
    const receiptMediaUid = await mediaStorageService.save(
      paymentReceiptDocument
    );

    const id = await idGeneratorService.dynamic(
      StationPaymentsEntity.name,
      "id"
    );
    const stationPayment = await appDatasource
      .createQueryBuilder()
      .insert()
      .into(StationPaymentsEntity)
      .values({
        id,
        stationId,
        paymentModeId,
        date,
        stateMediaUid,
        receiptMediaUid,
      })
      .execute();

    const stationPaymentId = toStringValue(stationPayment.identifiers[0].id);

    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(StationPaymentNaturesEntity)
      .values(
        natures.map((nature) => ({
          stationPaymentId,
          paymentNatureId: nature.natureId,
          amount: nature.amount,
          period: nature.period,
        }))
      )
      .execute();
  }

  async findAll() {
    const rows = await appDatasource
      .createQueryBuilder()
      .addSelect("s.code", "stationCode")
      .addSelect("s.name", "stationName")
      .addSelect("pm.name", "paymentModeName")
      .addSelect("sp.date", "date")
      .addSelect("sp.id", "id")
      .from(StationPaymentsEntity, "sp")
      .innerJoin(StationEntity, "s", "sp.station_id = s.id")
      .innerJoin(PaymentModeEntity, "pm", "sp.payment_mode_id = pm.id")
      .orderBy("sp.date", "DESC")
      .getRawMany();

    const stationPayments = rows.map((row) => ({
      id: toStringValue(row.id),
      station: {
        code: toStringValue(row.stationCode),
        name: toStringValue(row.stationName),
      },
      mode: toStringValue(row.paymentModeName),
      date: new Date(row.date).toISOString(),
    }));

    const data: StationPayment[] = [];

    // Load natures for each station payment
    for (const stationPayment of stationPayments) {
      const founds = await appDatasource
        .createQueryBuilder()
        .addSelect("pn.name", "name")
        .addSelect("spn.amount", "amount")
        .addSelect("spn.period", "period")
        .from(StationPaymentNaturesEntity, "spn")
        .innerJoin(PaymentNatureEntity, "pn", "spn.payment_nature_id = pn.id")
        .where("spn.station_payment_id = :stationPaymentId", {
          stationPaymentId: stationPayment.id,
        })
        .getRawMany();

      const natures = founds.map((found) => ({
        name: toStringValue(found.name),
        amount: toNumberValue(found.amount),
        period: toStringValue<PaymentNaturePeriod>(found.period),
      }));

      data.push({
        ...stationPayment,
        modeName: stationPayment.mode,
        natures,
        totalAmount: natures.reduce((acc, nature) => acc + nature.amount, 0),
      });
    }

    return data;
  }

  async delete(id: string) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(StationPaymentNaturesEntity)
      .where("station_payment_id = :id", { id })
      .execute();

    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(StationPaymentsEntity)
      .where("id = :id", { id })
      .execute();
  }
}

export default new StationPaymentsService();
