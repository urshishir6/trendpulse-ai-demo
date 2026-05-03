import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PostStatus = "draft" | "scheduled" | "published";

export type CalendarPost = {
  id: string;
  copy: string;
  date: string;
  time?: string;
  status: PostStatus;
  mediaNote?: string;
};

export type SavedDraft = {
  id: string;
  copy: string;
  createdAt: number;
};

type CalendarState = {
  savedDrafts: SavedDraft[];
  posts: CalendarPost[];
  addSavedDraft: (copy: string) => string;
  removeSavedDraft: (id: string) => void;
  addPost: (post: Omit<CalendarPost, "id"> & { id?: string }) => string;
  movePostToDate: (postId: string, date: string) => void;
  updatePost: (id: string, patch: Partial<Omit<CalendarPost, "id">>) => void;
  deletePost: (id: string) => void;
};

function newId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `tp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set, get) => ({
      savedDrafts: [],
      posts: [],
      addSavedDraft: (copy) => {
        const id = newId();
        set((s) => ({
          savedDrafts: [{ id, copy, createdAt: Date.now() }, ...s.savedDrafts],
        }));
        return id;
      },
      removeSavedDraft: (id) =>
        set((s) => ({ savedDrafts: s.savedDrafts.filter((d) => d.id !== id) })),
      addPost: (post) => {
        const id = post.id ?? newId();
        const full: CalendarPost = {
          id,
          copy: post.copy,
          date: post.date,
          time: post.time,
          status: post.status,
          mediaNote: post.mediaNote,
        };
        set((s) => ({ posts: [...s.posts.filter((p) => p.id !== id), full] }));
        return id;
      },
      movePostToDate: (postId, date) =>
        set((s) => ({
          posts: s.posts.map((p) => (p.id === postId ? { ...p, date } : p)),
        })),
      updatePost: (id, patch) =>
        set((s) => ({
          posts: s.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      deletePost: (id) => set((s) => ({ posts: s.posts.filter((p) => p.id !== id) })),
    }),
    { name: "trendpulse-calendar-v1" },
  ),
);

export function pickCalendarPostsForDate(posts: CalendarPost[], date: string) {
  return posts.filter((p) => p.date === date);
}
