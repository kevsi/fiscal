import axiosInstance from "../utils/axios";

export interface PaymentMode {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  lastUpdateAt: string;
}

export async function findAllPaymentModes() {
  const response = await axiosInstance.get("/payment-modes");
  return response.data as PaymentMode[];
}

export async function findPaymentModeById(id: number) {
  const response = await axiosInstance.get(`/payment-modes/${id}`);
  return response.data as PaymentMode;
}

export async function createPaymentMode({ name, description }: { name: string; description?: string }) {
  const response = await axiosInstance.post("/payment-modes", { name, description });
  return response.data as { message: string };
}

export async function updatePaymentMode(id: number, { name, description }: { name: string; description?: string }) {
  const response = await axiosInstance.put(`/payment-modes/${id}`, { name, description });
  return response.data as { message: string };
}

export async function deletePaymentMode(id: number) {
  const response = await axiosInstance.delete(`/payment-modes/${id}`);
  return response.data as { message: string };
}