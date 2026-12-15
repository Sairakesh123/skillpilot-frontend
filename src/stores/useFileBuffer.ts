import { create } from "zustand";

interface FileBufferState {
  file: File | null;
  setFile: (file: File | null) => void;
}

export const useFileBuffer = create<FileBufferState>((set) => ({
  file: null,
  setFile: (file) => set({ file }),
}));

