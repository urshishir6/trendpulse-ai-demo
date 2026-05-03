import { create } from "zustand";

type WorkspaceState = {
  displayName: string;
  lastAnalyzedKeyword: string | null;
  setDisplayName: (name: string) => void;
  setLastAnalyzedKeyword: (keyword: string | null) => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  displayName: "Jordan",
  lastAnalyzedKeyword: null,
  setDisplayName: (displayName) => set({ displayName }),
  setLastAnalyzedKeyword: (lastAnalyzedKeyword) => set({ lastAnalyzedKeyword }),
}));
