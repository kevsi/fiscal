import axiosInstance from "../utils/axios";

export interface BoardStats {
  totalPaymentsAmount: number;
  paymentCount: number;
  stationCount: number;
  averageAmount: number;
}

export async function getBoardStats() {
  const response = await axiosInstance.get("/board/stats");
  return response.data as BoardStats;
}