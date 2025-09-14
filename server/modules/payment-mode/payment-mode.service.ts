import { PaymentModeEntity } from "./payment-mode.model";
import appDatasource from "../../common/database/app-datasource";
import {
  toNumberValue,
  toStringOrUndefValue,
  toStringValue,
} from "../../common/helpers/formatter.helper";

class PaymentModeService {
  async findAll() {
    const paymentModes = await appDatasource
      .createQueryBuilder()
      .addSelect("pm.id", "id")
      .addSelect("pm.name", "name")
      .addSelect("pm.description", "description")
      .addSelect("pm.created_at", "createdAt")
      .addSelect("pm.last_update_at", "lastUpdateAt")
      .from(PaymentModeEntity, "pm")
      .getRawMany();

    return paymentModes.map((paymentMode) => ({
      id: toNumberValue(paymentMode.id),
      name: toStringValue(paymentMode.name),
      description: toStringOrUndefValue(paymentMode.description),
      createdAt: new Date(paymentMode.createdAt).toISOString(),
      lastUpdateAt: new Date(paymentMode.lastUpdateAt).toISOString(),
    }));
  }

  async findOne(id: number) {
    const paymentMode = await appDatasource
      .createQueryBuilder()
      .addSelect("pm.id", "id")
      .addSelect("pm.name", "name")
      .addSelect("pm.description", "description")
      .addSelect("pm.created_at", "createdAt")
      .addSelect("pm.last_update_at", "lastUpdateAt")
      .from(PaymentModeEntity, "pm")
      .where("pm.id = :id", { id })
      .getRawOne();

    if (!paymentMode) {
      return null;
    }

    return {
      id: toNumberValue(paymentMode.id),
      name: toStringValue(paymentMode.name),
      description: toStringOrUndefValue(paymentMode.description),
      createdAt: new Date(paymentMode.createdAt).toISOString(),
      lastUpdateAt: new Date(paymentMode.lastUpdateAt).toISOString(),
    };
  }

  async exists(id: number) {
    const paymentMode = await appDatasource
      .createQueryBuilder()
      .from(PaymentModeEntity, "pm")
      .where("pm.id = :id", { id })
      .getRawOne();

    return !!paymentMode;
  }

  async create({ name, description }: { name: string; description?: string }) {
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(PaymentModeEntity)
      .values({ name, description })
      .execute();
  }

  async update(
    id: number,
    { name, description }: { name: string; description?: string }
  ) {
    await appDatasource
      .createQueryBuilder()
      .update(PaymentModeEntity)
      .set({ name, description })
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(PaymentModeEntity)
      .where("id = :id", { id })
      .execute();
  }
}

export const paymentModeService = new PaymentModeService();
