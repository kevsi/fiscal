import appDatasource from "../../common/database/app-datasource";
import { UserEntity } from "./user.model";
import { toNumberValue, toStringValue } from "../../common/helpers/formatter.helper";
import { hashPassword } from "../auth/auth.helper";
import { SelectQueryBuilder } from "typeorm";

class UserService {
  async create({
    firstName,
    lastName,
    email,
    password,
    role,
  }: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: "super-admin" | "admin" | "user";
  }) {
    const hashedPassword = await hashPassword(password);
    await appDatasource
      .createQueryBuilder()
      .insert()
      .into(UserEntity)
      .values({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role,
      })
      .execute();
  }

  async findAll() {
    const users = await appDatasource
      .createQueryBuilder()
      .addSelect("u.id", "id")
      .addSelect("u.first_name", "firstName")
      .addSelect("u.last_name", "lastName")
      .addSelect("u.email", "email")
      .addSelect("u.role", "role")
      .addSelect("u.created_at", "createdAt")
      .addSelect("u.last_update_at", "lastUpdateAt")
      .from(UserEntity, "u")
      .getRawMany();

    return users.map((user) => {
      return {
        id: toNumberValue(user.id),
        firstName: toStringValue(user.firstName),
        lastName: toStringValue(user.lastName),
        email: toStringValue(user.email),
        role: toStringValue<"super-admin" | "admin" | "user">(user.role),
        createdAt: new Date(user.createdAt).toISOString(),
        lastUpdateAt: new Date(user.lastUpdateAt).toISOString(),
      };
    });
  }

  async findOne(id: number) {
    const query = await appDatasource.createQueryBuilder();

    this.#buildFindUserQuery(query);

    const user = await query.where("u.id = :id", { id }).getRawOne();

    if (!user) {
      return null;
    }

    return this.#formatUser(user);
  }

  async findByEmail(email: string) {
    const query = await appDatasource.createQueryBuilder();

    this.#buildFindUserQuery(query);

    const user = await query.where("u.email = :email", { email }).getRawOne();

    if (!user) {
      return null;
    }

    return this.#formatUser(user);
  }

  async getUserPassword (userId: number) {
    const user = await appDatasource.createQueryBuilder()
      .select("u.password", "password")
      .from(UserEntity, "u")
      .where("u.id = :id", { id: userId })
      .getRawOne();

    if (!user) {
      return null;
    }

    return toStringValue(user.password);
  }

  async exists(id: number) {
    const user = await appDatasource
      .createQueryBuilder()
      .from(UserEntity, "u")
      .where("u.id = :id", { id })
      .getRawOne();

    return !!user;
  }

  async update(
    id: number,
    {
      firstName,
      lastName,
      email,
      role,
    }: {
      firstName?: string;
      lastName?: string;
      email?: string;
      role?: "super-admin" | "admin" | "user";
    }
  ) {
    await appDatasource
      .createQueryBuilder()
      .update(UserEntity)
      .set({ firstName, lastName, email, role })
      .where("id = :id", { id })
      .execute();
  }

  async updatePassword(id: number, password: string) {
    const hashedPassword = await hashPassword(password);
    await appDatasource
      .createQueryBuilder()
      .update(UserEntity)
      .set({ password: hashedPassword })
      .where("id = :id", { id })
      .execute();
  }

  async delete(id: number) {
    await appDatasource
      .createQueryBuilder()
      .delete()
      .from(UserEntity)
      .where("id = :id", { id })
      .execute();
  }

  #buildFindUserQuery(query: SelectQueryBuilder<UserEntity>) {
    return query
      .addSelect("u.id", "id")
      .addSelect("u.first_name", "firstName")
      .addSelect("u.last_name", "lastName")
      .addSelect("u.email", "email")
      .addSelect("u.role", "role")
      .addSelect("u.created_at", "createdAt")
      .addSelect("u.last_update_at", "lastUpdateAt")
      .from(UserEntity, "u");
  }

  #formatUser(user: any) {
    return {
      id: toNumberValue(user.id),
      firstName: toStringValue(user.firstName),
      lastName: toStringValue(user.lastName),
      email: toStringValue(user.email),
      role: toStringValue<"super-admin" | "admin" | "user">(user.role),
      createdAt: new Date(user.createdAt).toISOString(),
      lastUpdateAt: new Date(user.lastUpdateAt).toISOString(),
    };
  }
}

export const userService = new UserService();
