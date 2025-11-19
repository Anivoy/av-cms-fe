"use client";

import { create } from "zustand";

type Theme = "light" | "dark";

type ThemeState = {
  theme: Theme;
  isInitialized: boolean;
  toggleTheme: () => void;
  initTheme: () => void;
};

export const useTheme = create<ThemeState>((set, get) => ({
  theme: "light",
  isInitialized: false,

  initTheme: () => {
    if (typeof window === "undefined") return;

    const savedTheme = (localStorage.getItem("theme") as Theme | null) || "light";

    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    }

    set({
      theme: savedTheme,
      isInitialized: true,
    });
  },

  toggleTheme: () => {
    const current = get().theme;
    const next = current === "light" ? "dark" : "light";

    if (typeof window !== "undefined") {
      localStorage.setItem("theme", next);
      if (next === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
    }

    set({ theme: next });
  },
}));
