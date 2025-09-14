import axiosInstance from "../utils/axios";

export interface Station {
  id: number;
  code: string;
  name: string;
  city: string;
  department: string;
  email?: string;
  phone?: string;
  description?: string;
  address?: string;
  createdAt: string;
  lastUpdateAt: string;
}

export interface StationDetail extends Station {
  cityId: number;
  departmentId: number;
}

export interface City {
  id: number;
  name: string;
}

export async function findAllStations() {
  const response = await axiosInstance.get("/stations");
  return response.data as Station[];
}

export async function findStationById(id: number) {
  const response = await axiosInstance.get(`/stations/${id}`);
  return response.data as StationDetail;
}

export async function createStation({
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
  const response = await axiosInstance.post("/stations", {
    code,
    name,
    cityId,
    email,
    phone,
    description,
    address,
  });
  return response.data as { message: string };
}

export async function updateStation(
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
  const response = await axiosInstance.put(`/stations/${id}`, {
    code,
    name,
    cityId,
    email,
    phone,
    description,
    address,
  });
  return response.data as { message: string };
}

export async function deleteStation(id: number) {
  const response = await axiosInstance.delete(`/stations/${id}`);
  return response.data as { message: string };
}

export async function getCitiesByDepartment(departmentId: number) {
  const response = await axiosInstance.get(`/stations/cities-by-department/${departmentId}`);
  return response.data as City[];
}
