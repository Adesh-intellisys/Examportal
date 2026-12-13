import { useWindowDimensions } from "react-native";

export const DESKTOP_BREAKPOINT = 900;
export const SIDEBAR_WIDTH = 184;

/** Width left for the page (window width minus the sidebar). */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  return width >= DESKTOP_BREAKPOINT ? width - SIDEBAR_WIDTH : width;
}