
import { StateCreator } from "zustand";
import { User } from "../queries/auth.queries";

export interface UserSessionSlice {
  userSession?: User;
  setUserSession: (userSession: User) => void;
  clearUserSession: () => void;
}

export const createUserSessionSlice: StateCreator<
  UserSessionSlice,
  [],
  [],
  UserSessionSlice
> = (set) => ({
  userSession: undefined,
  setUserSession: (userSession) => {
    set({ userSession });
  },
  clearUserSession: () => {
    set({ userSession: undefined });
  },
});
