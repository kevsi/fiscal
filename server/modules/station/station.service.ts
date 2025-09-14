import appDatasource from "../../common/database/app-datasource";
import { toNumberValue, toStringOrUndefValue, toStringValue } from "../../common/helpers/formatter.helper";
import { StationEntity } from "./station.model";
import { CityEntity } from "../city/city.model";
import { DepartmentEntity } from "../department/department.model";

class StationService {
  async findAll() {
    const stations = await appDatasource
      .createQueryBuilder()
      .addSelect("s.id", "id")
      .addSelect("s.code", "code")
      .addSelect("s.name", "name")
      .addSelect("c.name", "city")
      .addSelect("d.name", "department")
      .addSelect("s.email", "email")
      .addSelect("s.phone", "phone")
      .addSelect("s.description", "description")
      .addSelect("s.address", "address")
      .addSelect("s.created_at", "createdAt")
      .addSelect("s.last_update_at", "lastUpdateAt")
      .from(StationEntity, "s")
      .innerJoin(CityEntity, "c", "s.city_id = c.id")
      .innerJoin(DepartmentEntity, "d", "c.department_id = d.id")
      .getRawMany();

    return stations.map((station) => ({
      id: toNumberValue(station.id),
      code: toStringValue(station.code),
      name: toStringValue(station.name),
      city: toStringValue(station.city),
      department: toStringValue(station.department),
      email: toStringOrUndefValue(station.email),
      phone: toStringOrUndefValue(station.phone),
      description: toStringOrUndefValue(station.description),
      address: toStringOrUndefValue(station.address),
      createdAt: new Date(station.createdAt).toISOString(),
      lastUpdateAt: new Date(station.lastUpdateAt).toISOString(),
    }));
  }

  async findOne(id: number) {
    const station = await appDatasource
      .createQueryBuilder()
      .addSelect("s.id", "id")
      .addSelect("s.code", "code")
      .addSelect("s.name", "name")
      .addSelect("s.city_id", "cityId")
      .addSelect("c.name", "city")
      .addSelect("d.id", "departmentId")
      .addSelect("d.name", "department")
      .addSelect("s.email", "email")
      .addSelect("s.phone", "phone")
      .addSelect("s.description", "description")
      .addSelect("s.address", "address")
      .addSelect("s.created_at", "createdAt")
      .addSelect("s.last_update_at", "lastUpdateAt")
      .from(StationEntity, "s")
      .innerJoin(CityEntity, "c", "s.city_id = c.id")
      .innerJoin(DepartmentEntity, "d", "c.department_id = d.id")
      .where("s.id = :id", { id })
      .getRawOne();

    if (!station) {
      return null;
    }

    return {
      id: toNumberValue(station.id),
      code: toStringValue(station.code),
      name: toStringValue(station.name),
      cityId: toNumberValue(station.cityId),
      city: toStringValue(station.city),
      departmentId: toNumberValue(station.departmentId),
      department: toStringValue(station.department),
      email: toStringOrUndefValue(station.email),
      phone: toStringOrUndefValue(station.phone),
      description: toStringOrUndefValue(station.description),
      address: toStringOrUndefValue(station.address),
      createdAt: new Date(station.createdAt).toISOString(),
      lastUpdateAt: new Date(station.lastUpdateAt).toISOString(),
    };
  }

  async exists(id: number) {
    const station = await appDatasource
      .createQueryBuilder()
      .from(StationEntity, "s")
      .where("s.id = :id", { id })
      .getRawOne();

    return !!station;
  }

  async create({
    code,
    name,
    cityId,
    email,
    phone,
    description,
    address,
  }: {
    code: string;
    name: string;
    cityId: number;
    email?: string;
    phone?: string;
    description?: string;
    address?: string;
  }) {
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(StationEntity)
      .values({
        code,
        name,
        cityId,
        email,
        phone,
        description,
        address,
      })
      .execute();
  }

  async update(
    id: number,
    {
      code,
      name,
      cityId,
      email,
      phone,
      description,
      address,
    }: {
      code?: string;
      name?: string;
      cityId?: number;
      email?: string;
      phone?: string;
      description?: string;
      address?: string;
    }
  ) {
    const updateData: any = {};
    
    if (code !== undefined) updateData.code = code;
    if (name !== undefined) updateData.name = name;
    if (cityId !== undefined) updateData.cityId = cityId;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (description !== undefined) updateData.description = description;
    if (address !== undefined) updateData.address = address;

    await appDatasource
      .createQueryBuilder()
      .update(StationEntity)
      .set(updateData)
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(StationEntity)
      .where("id = :id", { id })
      .execute();
  }

  async findCitiesByDepartment(departmentId: number) {
    const cities = await appDatasource
      .createQueryBuilder()
      .addSelect("c.id", "id")
      .addSelect("c.name", "name")
      .from(CityEntity, "c")
      .where("c.department_id = :departmentId", { departmentId })
      .getRawMany();

    return cities.map((city) => ({
      id: toNumberValue(city.id),
      name: toStringValue(city.name),
    }));
  }
}

export const stationService = new StationService();
