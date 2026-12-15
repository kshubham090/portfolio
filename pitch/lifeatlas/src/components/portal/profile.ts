import { createContext, useContext } from "react";
import type { Mode, Profile } from "./model";
export type Change = (p: Profile) => void;
type Store = {
  p: Profile;
  mode: Mode;
  setMode: (m: Mode) => void;
  edit: (change: Change) => Promise<void>;
  reset: () => Promise<void>;
  notice: (s: string) => void;
};
export const State = createContext<Store | null>(null);
export function useProfile() {
  const found = useContext(State);
  if (!found) throw Error("Profile is unavailable");
  return found;
}
