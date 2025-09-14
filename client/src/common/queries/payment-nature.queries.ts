import axiosInstance from "../utils/axios";

export interface PaymentNature {
  id: number;
  code: string;
  accountNumber: string;
  name: string;
  description?: string;
  createdAt: string;
  lastUpdateAt: string;
}

export async function findAllPaymentNatures() {
  const response = await axiosInstance.get("/payment-natures");
  return response.data as PaymentNature[];
}

export async function findPaymentNatureById(id: number) {
  const response = await axiosInstance.get(`/payment-natures/${id}`);
  return response.data as PaymentNature;
}

export async function createPaymentNature({
  code,
  accountNumber,
  name,
  description,
}: {
  code: string;
  accountNumber: string;
  name: string;
  description?: string;
}) {
  const response = await axiosInstance.post("/payment-natures", {
    code,
    accountNumber,
    name,
    description,
  });
  return response.data as { message: string };
}

export async function updatePaymentNature(
  id: number,
  {
    code,
    accountNumber,
    name,
    description,
  }: {
    code?: string;
    accountNumber?: string;
    name?: string;
    description?: string;
  }
) {
  const response = await axiosInstance.put(`/payment-natures/${id}`, {
    code,
    accountNumber,
    name,
    description,
  });
  return response.data as { message: string };
}

export async function deletePaymentNature(id: number) {
  const response = await axiosInstance.delete(`/payment-natures/${id}`);
  return response.data as { message: string };
}
