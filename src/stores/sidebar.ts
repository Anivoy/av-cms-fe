"use client";

import { create } from "zustand";

type SidebarState = {
  isExpanded: boolean;
  isMobileOpen: boolean;
  isHovered: boolean;
  activeItem: string | null;
  openSubmenu: string | null;
  isMobile: boolean;

  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  setIsHovered: (value: boolean) => void;
  setActiveItem: (item: string | null) => void;
  toggleSubmenu: (item: string) => void;
  refreshMobileState: () => void;
};

export const useSidebar = create<SidebarState>((set, get) => ({
  isExpanded: true,
  isMobileOpen: false,
  isHovered: false,
  activeItem: null,
  openSubmenu: null,
  isMobile: false,

  refreshMobileState: () => {
    if (typeof window === "undefined") return;
    const mobile = window.innerWidth < 768;

    set({
      isMobile: mobile,
      isMobileOpen: mobile ? get().isMobileOpen : false,
    });
  },

  toggleSidebar: () => {
    if (!get().isMobile) {
      set((s) => ({ isExpanded: !s.isExpanded }));
    }
  },

  toggleMobileSidebar: () => {
    set((s) => ({ isMobileOpen: !s.isMobileOpen }));
  },

  setIsHovered: (v) => set({ isHovered: v }),

  setActiveItem: (item) => set({ activeItem: item }),

  toggleSubmenu: (item) =>
    set((s) => ({
      openSubmenu: s.openSubmenu === item ? null : item,
    })),
}));
