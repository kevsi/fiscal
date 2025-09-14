import axiosInstance from "../utils/axios";

export interface Department {
  id: number;
  name: string;
  createdAt: string;
  lastUpdateAt: string;
}

export async function findAllDepartments() {
  const response = await axiosInstance.get("/departments");
  return response.data as Department[];
}

export async function findDepartmentById(id: number) {
  const response = await axiosInstance.get(`/departments/${id}`);
  return response.data as Department;
}

export async function createDepartment({ name }: { name: string }) {
  const response = await axiosInstance.post("/departments", { name });
  return response.data as { message: string };
}

export async function updateDepartment(id: number, { name }: { name: string }) {
  const response = await axiosInstance.put(`/departments/${id}`, { name });
  return response.data as { message: string };
}

export async function deleteDepartment(id: number) {
  const response = await axiosInstance.delete(`/departments/${id}`);
  return response.data as { message: string };
}