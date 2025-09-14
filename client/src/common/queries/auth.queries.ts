import axiosInstance from "../utils/axios";

export interface User {
    firstName: string;
    lastName: string;
    email: string;
    role: "super-admin" | "admin" | "user";
    id: number;
}

export async function checkSuperAdmin() {
  const response = await axiosInstance.get("/auth/check-super-admin");
  return response.data as { hasSuperAdmin: boolean }
}

export async function setupSuperAdmin({
  firstName,
  lastName,
  email,
  password
}: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const response = await axiosInstance.post("/auth/setup", {
    firstName,
    lastName,
    email,
    password
  });
  return response.data as { message: string }
}

export async function login({
  email,
  password
}: {
  email: string;
  password: string;
}) {
  const response = await axiosInstance.post("/auth/login", {
    email,
    password
  });
  return response.data as { message: string, user: User }
}

export async function logout() {
  const response = await axiosInstance.post("/auth/logout");
  return response.data as { message: string }
}

export async function status() { 
  const response = await axiosInstance.get("/auth/status");
  return response.data as { isAuthenticated: boolean, user: User }
}