import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { AppState } from "./types";

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      tasks: [],
      clips: [],

      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, { ...task, id: nanoid() }],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          clips: state.clips.filter((clip) => clip.taskId !== id),
        })),

      addClip: (clip) =>
        set((state) => ({
          clips: [...state.clips, { ...clip, id: nanoid() }],
        })),

      updateClip: (id, updates) =>
        set((state) => ({
          clips: state.clips.map((clip) =>
            clip.id === id ? { ...clip, ...updates } : clip
          ),
        })),

      deleteClip: (id) =>
        set((state) => ({
          clips: state.clips.filter((clip) => clip.id !== id),
        })),
    }),
    {
      name: "timeboi-storage",
      storage: createJSONStorage(() => {
        // Only use localStorage on the client
        if (typeof window !== "undefined") {
          return localStorage;
        }
        // Return a no-op storage for SSR
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
    }
  )
);
