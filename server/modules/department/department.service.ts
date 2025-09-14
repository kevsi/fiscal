import appDatasource from "../../common/database/app-datasource";
import { DepartmentEntity } from "./department.model";
import { toNumberValue, toStringValue } from "../../common/helpers/formatter.helper";

class DepartmentService {
  async findAll() {
    const departments = await appDatasource
      .createQueryBuilder()
      .addSelect("d.id", "id")
      .addSelect("d.name", "name")
      .addSelect("d.created_at", "createdAt")
      .addSelect("d.last_update_at", "lastUpdateAt")
      .from(DepartmentEntity, "d")
      .getRawMany();

    return departments.map((department) => ({
      id: toNumberValue(department.id),
      name: toStringValue(department.name),
      createdAt: new Date(department.createdAt).toISOString(),
      lastUpdateAt: new Date(department.lastUpdateAt).toISOString(),
    }));
  }

  async findOne(id: number) {
    const department = await appDatasource
      .createQueryBuilder()
      .addSelect("d.id", "id")
      .addSelect("d.name", "name")
      .addSelect("d.created_at", "createdAt")
      .addSelect("d.last_update_at", "lastUpdateAt")
      .from(DepartmentEntity, "d")
      .where("d.id = :id", { id })
      .getRawOne();

    if (!department) {
      return null;
    }

    return {
      id: toNumberValue(department.id),
      name: toStringValue(department.name),
      createdAt: new Date(department.createdAt).toISOString(),
      lastUpdateAt: new Date(department.lastUpdateAt).toISOString(),
    };
  }

  async exists(id: number) {
    const department = await appDatasource
      .createQueryBuilder()
      .from(DepartmentEntity, "d")
      .where("d.id = :id", { id })
      .getRawOne();

    return !!department;
  }

  async create({ name }: { name: string }) {
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(DepartmentEntity)
      .values({ name })
      .execute();
  }

  async update(id: number, { name }: { name: string }) {
    await appDatasource
      .createQueryBuilder()
      .update(DepartmentEntity)
      .set({ name })
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(DepartmentEntity)
      .where("id = :id", { id })
      .execute();
  }
}

export const departmentService = new DepartmentService();