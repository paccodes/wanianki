import type { DropdownOption } from "./types";

const QUIZ_FONTS = [
  { value: "Noto Sans JP", label: "Standard font" },
  { value: "Noto Serif JP", label: "Serif font" },
  { value: "Klee One", label: "Pencil font" },
  { value: "Yuji Syuku", label: "Brush font" },
  { value: "Yusei Magic", label: "Marker font" },
  { value: "Dela Gothic One", label: "Poster font" },
] as const;

export type QuizFontFamily = (typeof QUIZ_FONTS)[number]["value"];

export type QuizFont = QuizFontFamily | "random";

export const QUIZ_FONT_FAMILIES: QuizFontFamily[] = QUIZ_FONTS.map(
  ({ value }) => value,
);

export const QUIZ_FONT_OPTIONS: DropdownOption<QuizFont>[] = [
  ...QUIZ_FONTS,
  { value: "random", label: "Random font" },
];
