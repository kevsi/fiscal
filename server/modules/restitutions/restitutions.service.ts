import {
  toNumberValue,
  toStringValue,
} from "../../common/helpers/formatter.helper";
import appDatasource from "../../common/database/app-datasource";
import {
  StationPaymentNaturesEntity,
  StationPaymentsEntity,
} from "../../modules/station-payments/station-payments.model";
import { StationEntity } from "../../modules/station/station.model";
import { PaymentModeEntity } from "../../modules/payment-mode/payment-mode.model";
import {
  PaymentNaturePeriod,
  StationPayment,
} from "../../modules/station-payments/station-payments.service";
import { PaymentNatureEntity } from "../../modules/payment-nature/payment-nature.model";

class RestitutionService {
  async load({
    postId,
    startDate,
    endDate,
    natureIds,
    modeIds,
  }: {
    postId?: number;
    startDate: Date;
    endDate: Date;
    natureIds?: number[];
    modeIds?: number[];
  }) {
    const query = appDatasource
      .createQueryBuilder()
      .addSelect("s.code", "stationCode")
      .addSelect("s.name", "stationName")
      .addSelect("pm.name", "paymentModeName")
      .addSelect("sp.date", "date")
      .addSelect("sp.id", "id")
      .from(StationPaymentsEntity, "sp")
      .innerJoin(StationEntity, "s", "sp.station_id = s.id")
      .innerJoin(PaymentModeEntity, "pm", "sp.payment_mode_id = pm.id");

    if (natureIds) {
      query.andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select("spn.station_payment_id")
          .from(StationPaymentNaturesEntity, "spn")
          .where("spn.payment_nature_id IN (:...natureIds)", { natureIds });
        return qb.where(`sp.id IN (${subQuery.getQuery()})`);
      });
    }

    if (modeIds) {
      query.andWhere("sp.payment_mode_id IN (:...modeIds)", { modeIds });
    }

    if (postId) {
      query.andWhere("sp.station_id = :postId", { postId });
    }

    query
      .andWhere("sp.date BETWEEN :startDate AND :endDate", {
        startDate,
        endDate,
      })
      .orderBy("sp.date", "DESC");

    const rows = await query.getRawMany();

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

    for (const stationPayment of stationPayments) {
      const query = await appDatasource
        .createQueryBuilder()
        .addSelect("pn.code", "code")
        .addSelect("pn.name", "name")
        .addSelect("pn.accountNumber", "accountNumber")
        .addSelect("spn.amount", "amount")
        .addSelect("spn.period", "period")
        .from(StationPaymentNaturesEntity, "spn")
        .innerJoin(PaymentNatureEntity, "pn", "spn.payment_nature_id = pn.id")
        .where("spn.station_payment_id = :stationPaymentId", {
          stationPaymentId: stationPayment.id,
        });

      if (natureIds) {
        query.andWhere("spn.payment_nature_id IN (:...natureIds)", {
          natureIds,
        });
      }

      const founds = await query.getRawMany();

      const natures = founds.map((found) => ({
        code: toStringValue(found.code),
        name: toStringValue(found.name),
        accountNumber: toStringValue(found.accountNumber),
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
}

export default new RestitutionService();
