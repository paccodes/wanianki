import { computed, type ComputedRef, ref, type Ref, watch } from "vue";

import { QUIZ_FONT_FAMILIES, type QuizFontFamily } from "../quiz-fonts";
import type { QuizType, Subject } from "../types";
import { getRandomItem } from "../utils";

import { quizFont } from "./use-review-preferences";

interface Parameters {
  subject: Ref<Subject | null>;
  quizType: Ref<QuizType>;
}

export const useQuizFont = ({
  subject,
  quizType,
}: Parameters): ComputedRef<string> => {
  const randomFont = ref<QuizFontFamily>();

  watch(
    [subject, quizType],
    () => {
      randomFont.value = getRandomItem(QUIZ_FONT_FAMILIES, randomFont.value);
    },
    { immediate: true },
  );

  return computed<string>(() => {
    const font =
      quizFont.value === "random" ? randomFont.value : quizFont.value;

    return `"${font}", var(--japanese-font-family)`;
  });
};
