import axiosInstance from "../utils/axios";
import { User } from "./auth.queries";

export interface FullUser extends User {
  createdAt: string;
  updatedAt: string;
}

export async function findAllUsers() {
  const response = await axiosInstance.get("/users");
  return response.data as FullUser[];
}

export async function createUser({
  firstName,
  lastName,
  email,
  password,
  role
}: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "super-admin" | "admin" | "user";
}) {
  const response = await axiosInstance.post("/users", {
    firstName,
    lastName,
    email,
    password,
    role
  });
  return response.data as FullUser;
}

export async function updateUser(id: number, {
  firstName,
  lastName,
  email,
  password,
  role
}: {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  role?: "super-admin" | "admin" | "user";
}) {
  const response = await axiosInstance.put(`/users/${id}`, {
    firstName,
    lastName,
    email,
    password,
    role
  });
  return response.data as FullUser;
}

export async function updateUserPassword(id: number, password: string) {
  const response = await axiosInstance.put(`/users/${id}/password`, {
    password
  });
  return response.data as FullUser;
}

export async function deleteUser(id: number) {
  const response = await axiosInstance.delete(`/users/${id}`);
  return response.data as { message: string };
}
