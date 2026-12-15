import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CodingLanguage } from "@/types/api";

export interface PreferencesState {
  targetRole: string;
  targetLevel: "Junior" | "Mid-Level" | "Senior" | "Staff";
  defaultLanguage: CodingLanguage;
  editorFontSize: number;
  editorWordWrap: boolean;
  updatePreferences: (
    patch: Partial<
      Pick<
        PreferencesState,
        | "targetRole"
        | "targetLevel"
        | "defaultLanguage"
        | "editorFontSize"
        | "editorWordWrap"
      >
    >,
  ) => void;
  resetPreferences: () => void;
}

const defaults = {
  targetRole: "Software Engineer",
  targetLevel: "Mid-Level" as const,
  defaultLanguage: "Java" as CodingLanguage,
  editorFontSize: 13,
  editorWordWrap: true,
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...defaults,
      updatePreferences: (patch) => set((s) => ({ ...s, ...patch })),
      resetPreferences: () => set(defaults),
    }),
    {
      name: "skillpilot-preferences-v1",
    },
  ),
);

