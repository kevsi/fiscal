import appDatasource from "../../common/database/app-datasource";
import { UserEntity } from "../users/user.model";
import { userService } from "../users/user.service";
import { isSamePassword } from "./auth.helper";

export class AuthService {
  async login(email: string, password: string) {
    const user = await userService.findByEmail(email);

    if (!user) {
      return null;
    }

    const hashedPassword = await userService.getUserPassword(user.id);

    const isPasswordValid = await isSamePassword(password, hashedPassword);

    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async hasSuperAdmin() {
    const found = await appDatasource
      .createQueryBuilder()
      .select("u.id", "id")
      .from(UserEntity, "u")
      .where("u.role = :role", { role: "super-admin" })
      .getRawOne();

    return !!found;
  }

  async createSuperAdmin({
    firstName,
    lastName,
    email,
    password,
  }: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    await userService.create({
      firstName,
      lastName,
      email,
      password,
      role: "super-admin",
    });
  }
}

export const authService = new AuthService();
