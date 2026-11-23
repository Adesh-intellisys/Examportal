export const colors = {
  bgPrimary: "#07152D",
  bgSecondary: "#101D42",
  purple: "#6957FF",
  purpleLight: "#9B7BFF",
  text: "#FFFFFF",
  sectionBg: "#F7F8FF",
  heading: "#102344",
  green: "#00B894",
  orange: "#FFAA24",
  blue: "#1685FF",
  danger: "#FF5C5C",
  border: "#D9DCF0",
};

export type ToneName = "purple" | "mint" | "peach" | "sky" | "rose";

export interface Tone {
  from: string;
  to: string;
  ring: string;
  fg: string;
  text: string;
  bar: [string, string];
}

// pastel palette, same colours as the web page
export const tones: Record<ToneName, Tone> = {
  purple: { from: "#ECE9FF", to: "#F8F6FF", ring: "#D9D3FF", fg: "#6957FF", text: "#5A49E6", bar: ["#6957FF", "#9B7BFF"] },
  mint:   { from: "#DDF7EF", to: "#F2FCF8", ring: "#B9ECDC", fg: "#00B894", text: "#00876C", bar: ["#00B894", "#55E0C0"] },
  peach:  { from: "#FFEFD6", to: "#FFF9EE", ring: "#FFDBA3", fg: "#F29A00", text: "#B36B00", bar: ["#FFAA24", "#FFCF7A"] },
  sky:    { from: "#DCEEFF", to: "#F1F8FF", ring: "#B7DBFF", fg: "#1685FF", text: "#0E64C2", bar: ["#1685FF", "#6DB8FF"] },
  rose:   { from: "#FFE3EE", to: "#FFF4F8", ring: "#FFC2D6", fg: "#E0457B", text: "#B82A5C", bar: ["#E0457B", "#FF8FB3"] },
};