import appDatasource from "../../common/database/app-datasource";
import { toNumberValue } from "../../common/helpers/formatter.helper";
import { StationPaymentNaturesEntity, StationPaymentsEntity } from "../station-payments/station-payments.model";
import { StationEntity } from "../station/station.model";

export interface BoardStats {
  totalPaymentsAmount: number;
  paymentCount: number;
  stationCount: number;
  averageAmount: number;
}

export class BoardService {
  async getStats(): Promise<BoardStats> {
    const totalAmount = await appDatasource
      .createQueryBuilder()
      .select("SUM(spn.amount)", "sum")
      .from(StationPaymentNaturesEntity, "spn")
      .getRawOne();

    const paymentCount = await appDatasource
      .createQueryBuilder()
      .select("COUNT(sp.id)", "count")
      .from(StationPaymentsEntity, "sp")
      .getRawOne();

    const stationCount = await appDatasource
      .createQueryBuilder()
      .select("COUNT(s.id)", "count")
      .from(StationEntity, "s")
      .getRawOne();

    return {
      totalPaymentsAmount: toNumberValue(totalAmount.sum),
      paymentCount: toNumberValue(paymentCount.count),
      stationCount: toNumberValue(stationCount.count),
      averageAmount: toNumberValue(totalAmount.sum / paymentCount.count),
    };
  }
}

export default new BoardService();
