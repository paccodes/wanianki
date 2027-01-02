import { computed, type ComputedRef, ref, type Ref, watch } from "vue";

import { QUIZ_FONT_FAMILIES, type QuizFontFamily } from "../quiz-fonts";
import type { QuizType, Subject } from "../types";
import { getRandomItem, loadFont } from "../utils";

import { quizFont } from "./use-review-preferences";

interface Parameters {
  subject: Ref<Subject | null>;
  quizType: Ref<QuizType>;
  characters: Ref<string | null>;
}

interface ReturnValue {
  fontFamily: ComputedRef<string>;
  isFontReady: Ref<boolean>;
}

export const useQuizFont = ({
  subject,
  quizType,
  characters,
}: Parameters): ReturnValue => {
  const randomFont = ref<QuizFontFamily>();
  const isFontReady = ref<boolean>(false);

  const font = computed<string>(
    () =>
      `"${quizFont.value === "random" ? randomFont.value : quizFont.value}"`,
  );
  const fontFamily = computed<string>(
    () => `${font.value}, var(--japanese-font-family)`,
  );

  watch(
    [subject, quizType],
    async () => {
      randomFont.value = getRandomItem(QUIZ_FONT_FAMILIES, randomFont.value);
      isFontReady.value = false;

      await loadFont(font.value, characters.value ?? "");

      isFontReady.value = true;
    },
    { immediate: true },
  );

  return { fontFamily, isFontReady };
};
