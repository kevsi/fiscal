import axiosInstance from "../utils/axios";
import { StationPayment } from "./station-payments.queries";

export async function getRestitutions(
  { postId, startDate, endDate, natureIds, modeIds }: {
    postId?: number;
    startDate: string;
    endDate: string;
    natureIds?: number[] ;
    modeIds?: number[] ;
  }
) {
  const query = new URLSearchParams({
    startDate,
    endDate
  });

  if (postId) {
    query.set("postId", postId.toString());
  }

  if (natureIds) {
    query.set("natureIds", natureIds.join(","));
  }

  if (modeIds) {
    query.set("modeIds", modeIds.join(","));
  }

  const response = await axiosInstance.get<StationPayment[]>(
    `/restitutions?${query.toString()}`
  );
  return response.data;
}
