"use client";
import { useEffect } from "react";
import { useTheme } from "@/stores/theme";

export default function ThemeBootstrap() {
  const initTheme = useTheme((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return null;
}
