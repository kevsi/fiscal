import { PaymentNatureEntity } from "./payment-nature.model";
import appDatasource from "../../common/database/app-datasource";
import {
  toNumberValue,
  toStringOrUndefValue,
  toStringValue,
} from "../../common/helpers/formatter.helper";

class PaymentNatureService {
  async findAll() {
    const paymentNatures = await appDatasource
      .createQueryBuilder()
      .addSelect("pn.id", "id")
      .addSelect("pn.code", "code")
      .addSelect("pn.account_number", "accountNumber")
      .addSelect("pn.name", "name")
      .addSelect("pn.description", "description")
      .addSelect("pn.created_at", "createdAt")
      .addSelect("pn.last_update_at", "lastUpdateAt")
      .from(PaymentNatureEntity, "pn")
      .getRawMany();

    return paymentNatures.map((paymentNature) => ({
      id: toNumberValue(paymentNature.id),
      code: toStringValue(paymentNature.code),
      accountNumber: toStringValue(paymentNature.accountNumber),
      name: toStringValue(paymentNature.name),
      description: toStringOrUndefValue(paymentNature.description),
      createdAt: new Date(paymentNature.createdAt).toISOString(),
      lastUpdateAt: new Date(paymentNature.lastUpdateAt).toISOString(),
    }));
  }

  async findOne(id: number) {
    const paymentNature = await appDatasource
      .createQueryBuilder()
      .addSelect("pn.id", "id")
      .addSelect("pn.code", "code")
      .addSelect("pn.account_number", "accountNumber")
      .addSelect("pn.name", "name")
      .addSelect("pn.description", "description")
      .addSelect("pn.created_at", "createdAt")
      .addSelect("pn.last_update_at", "lastUpdateAt")
      .from(PaymentNatureEntity, "pn")
      .where("pn.id = :id", { id })
      .getRawOne();

    if (!paymentNature) {
      return null;
    }

    return {
      id: toNumberValue(paymentNature.id),
      code: toStringValue(paymentNature.code),
      accountNumber: toStringValue(paymentNature.accountNumber),
      name: toStringValue(paymentNature.name),
      description: toStringOrUndefValue(paymentNature.description),
      createdAt: new Date(paymentNature.createdAt).toISOString(),
      lastUpdateAt: new Date(paymentNature.lastUpdateAt).toISOString(),
    };
  }

  async exists(id: number) {
    const paymentNature = await appDatasource
      .createQueryBuilder()
      .from(PaymentNatureEntity, "pn")
      .where("pn.id = :id", { id })
      .getRawOne();

    return !!paymentNature;
  }

  async create({
    code,
    accountNumber,
    name,
    description,
  }: {
    code: string;
    accountNumber: string;
    name: string;
    description?: string;
  }) {
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(PaymentNatureEntity)
      .values({ code, accountNumber, name, description })
      .execute();
  }

  async update(
    id: number,
    {
      code,
      accountNumber,
      name,
      description,
    }: {
      code?: string;
      accountNumber?: string;
      name?: string;
      description?: string;
    }
  ) {
    await appDatasource
      .createQueryBuilder()
      .update(PaymentNatureEntity)
      .set({ code, accountNumber, name, description })
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(PaymentNatureEntity)
      .where("id = :id", { id })
      .execute();
  }
}

export const paymentNatureService = new PaymentNatureService();
