import appDatasource from "../../common/database/app-datasource";
import { toNumberValue, toStringValue } from "../../common/helpers/formatter.helper";
import { CityEntity } from "./city.model";
import { DepartmentEntity } from "../department/department.model";

class CityService {
  async findAll() {
    const cities = await appDatasource
      .createQueryBuilder()
      .addSelect("c.id", "id")
      .addSelect("c.name", "name")
      .addSelect("d.name", "department")
      .addSelect("c.created_at", "createdAt")
      .addSelect("c.last_update_at", "lastUpdateAt")
      .from(CityEntity, "c")
      .innerJoin(DepartmentEntity, "d", "c.department_id = d.id")
      .getRawMany();

    return cities.map((city) => ({
      id: toNumberValue(city.id),
      name: toStringValue(city.name),
      createdAt: new Date(city.createdAt).toISOString(),
      lastUpdateAt: new Date(city.lastUpdateAt).toISOString(),
      department: toStringValue(city.department),
    }));
  }

  async findOne(id: number) {
    const city = await appDatasource
      .createQueryBuilder()
      .addSelect("c.id", "id")
      .addSelect("c.name", "name")
      .addSelect("d.name", "department")
      .addSelect("c.created_at", "createdAt")
      .addSelect("c.last_update_at", "lastUpdateAt")
      .from(CityEntity, "c")
      .innerJoin(DepartmentEntity, "d", "c.department_id = d.id")
      .where("c.id = :id", { id })
      .getRawOne();

    if (!city) {
      return null;
    }

    return {
      id: toNumberValue(city.id),
      name: toStringValue(city.name),
      createdAt: new Date(city.createdAt).toISOString(),
      lastUpdateAt: new Date(city.lastUpdateAt).toISOString(),
      department: toStringValue(city.department),
    };
  }

  async exists(id: number) {
    const city = await appDatasource
      .createQueryBuilder()
      .from(CityEntity, "c")
      .where("c.id = :id", { id })
      .getRawOne();

    return !!city;
  }

  async create({ name, departmentId }: { name: string; departmentId: number }) {
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(CityEntity)
      .values({ name, departmentId })
      .execute();
  }

  async update(id: number, { name, departmentId }: { name: string; departmentId: number }) {
    await appDatasource
      .createQueryBuilder()
      .update(CityEntity)
      .set({ name, departmentId })
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(CityEntity)
      .where("id = :id", { id })
      .execute();
  }
}

export const cityService = new CityService();