import axiosInstance from "../utils/axios";
import { PaymentMode } from "./payment-mode.queries";

export type NaturePeriod = {
  value: PaymentNaturePeriod;
  label: string;
};

export type PaymentNaturePeriod = "previous" | "current" | "prior";

export interface StationPayment {
  id: number;
  station: {
    code: string;
    name: string;
  };
  modeName: string;
  date: string;
  natures: {
    code: string;
    name: string;
    accountNumber: string;
    amount: number;
    period: PaymentNaturePeriod;
  }[];
  totalAmount: number;
}

export interface PaymentFormData {
  stationId: number | null;
  natures: { natureId: number; type: string; amount: number; period: string }[];
  paymentModeId: number | null;
  statementFile: File | null;
  receiptFile: File | null;
  date: Date | null;
}

export async function createStationPayment(data: PaymentFormData) {
  const payload = {
    stationId: data.stationId,
    paymentModeId: data.paymentModeId,
    "payment-state": data.statementFile,
    "payment-receipt": data.receiptFile,
    date: data.date?.toISOString(),
    natures: data.natures.map((nature) => ({
      natureId: nature.natureId,
      amount: nature.amount,
      period: nature.period,
    })),
  };
  const response = await axiosInstance.postForm(`/payments`, payload);
  return response.data as { message: string };
}

export async function findAllStationPayments() {
  const response = await axiosInstance.get<StationPayment[]>(`/payments`);
  return response.data; 
}

export async function deleteStationPayment(id: number) {
  const response = await axiosInstance.delete(`/payments/${id}`);
  return response.data as { message: string };
}