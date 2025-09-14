import axiosInstance from "../utils/axios";

export interface City {
  id: number;
  name: string;
  department: string;
  createdAt: string;
  lastUpdateAt: string;
}

export async function findAllCities() {
  const response = await axiosInstance.get("/cities");
  return response.data as City[];
}

export async function findCityById(id: number) {
  const response = await axiosInstance.get(`/cities/${id}`);
  return response.data as City;
}

export async function createCity({ name, departmentId }: { name: string; departmentId: number }) {
  const response = await axiosInstance.post("/cities", { name, departmentId });
  return response.data as { message: string };
}

export async function updateCity(id: number, { name, departmentId }: { name: string; departmentId: number }) {
  const response = await axiosInstance.put(`/cities/${id}`, { name, departmentId });
  return response.data as { message: string };
}

export async function deleteCity(id: number) {
  const response = await axiosInstance.delete(`/cities/${id}`);
  return response.data as { message: string };
}