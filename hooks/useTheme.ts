import { useShallow } from "zustand/react/shallow";
import { useThemeStore } from "../store/themeStore";

export function useTheme() {
  const theme = useThemeStore(
    useShallow((state) => ({
      darkMode: state.darkMode,
      background: state.background,
      text: state.text,
      header: state.header,
      tabBar: state.tabBar,
      border: state.border,
      overlay: state.overlay,

      filterBg: state.filterBg,
      filterActiveBg: state.filterActiveBg,
      filterText: state.filterText,
      filterActiveText: state.filterActiveText,
      
      card: state.card,
    }))
  );

  return theme;
}