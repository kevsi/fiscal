import { create } from "zustand";
import { UserSessionSlice, createUserSessionSlice } from "./user-session.slice";

type AppStore = UserSessionSlice;

export const useAppStore = create<AppStore>((...a) => ({
  ...createUserSessionSlice(...a),
}));
