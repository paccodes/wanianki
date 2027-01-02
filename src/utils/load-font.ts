const LOADING_TIMEOUT = 300;

export const loadFont = async (
  fontFamily: string,
  text: string,
): Promise<void> => {
  await Promise.race([
    document.fonts.load(`16px ${fontFamily}`, text).catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, LOADING_TIMEOUT)),
  ]);
};
