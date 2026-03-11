import { create } from "zustand";

type ThemeStore = {
  darkMode: boolean;
  background: string;
  text: string;
  header: string;
  tabBar: string;
  border: string;
  overlay: string;

  filterBg: string;
  filterActiveBg: string;
  filterText: string;
  filterActiveText: string;

  card: string;

  toggleTheme: () => void;
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  darkMode: false,

  // initial light theme colors
background: "#f8fffc",
text: "#000",
header: "#f8fffc",
tabBar: "#f8fffc",
border: "#eee",
overlay: "rgba(244, 255, 245, 0.4)",

card: "#f3f4f6",

filterBg: "#f1f1f1",
filterActiveBg: "#000",
filterText: "#333",
filterActiveText: "#fff",

  toggleTheme: () =>
    set((state) => {
      const isDark = !state.darkMode;
      return {
        darkMode: isDark,

        background: isDark ? "#000e06" : "#fff", // background - #000e06/#fff - main screen background
        text: isDark ? "#fff" : "#000000", // text - #fff/#000000 - default app text color
        header: isDark ? "#000e06" : "#fff", // header - #000e06/#fff - top navigation/header background
        tabBar: isDark ? "#000e06" : "#fff", // tabBar - #000e06/#fff - bottom tab bar background
        border: isDark ? "#1e293b" : "#eee", // border - #1e293b/#eee - separators, list dividers, borders
        overlay: "rgba(0,0,0,0.4)", // overlay - rgba(0,0,0,0.4) - modal backdrop dim
        card: isDark ? "#011400" : "#f3f4f6", // card - #0f172a/#f3f4f6 - card components (e.g. Total Invoices box)
        filterBg: isDark ? "#012200" : "#f1f1f1", // filterBg - #1e293b/#f1f1f1 - filter button background (default)
        filterActiveBg: isDark ? "#22c55e" : "#000", // filterActiveBg - #22c55e/#000 - selected filter background
        filterText: isDark ? "#cbd5f5" : "#333", // filterText - #cbd5f5/#333 - filter button text (default)
        filterActiveText: "#fff", // filterActiveText - #fff - selected filter text
      };
    }),
}));