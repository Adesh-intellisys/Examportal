import { Platform, useWindowDimensions } from "react-native";

export const SIDEBAR_WIDTH = 154;
export const DESKTOP_BREAKPOINT = 1024;

export function useLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= DESKTOP_BREAKPOINT;
  const contentWidth = isDesktop ? width - SIDEBAR_WIDTH : width;
  const cols = contentWidth >= 900 ? 3 : contentWidth >= 640 ? 2 : 1;
  return { width, isDesktop, contentWidth, cols };
}
