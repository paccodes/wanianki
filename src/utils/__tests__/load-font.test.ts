import { afterEach, describe, expect, it, vi } from "vitest";

import { loadFont } from "../load-font";

const stubFontLoad = (implementation: () => Promise<unknown>) => {
  const fontLoadMock = vi.fn(implementation);

  vi.stubGlobal("document", { fonts: { load: fontLoadMock } });

  return fontLoadMock;
};

describe("loadFont", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("loads the font for the given text", async () => {
    const fontLoadMock = stubFontLoad(() => Promise.resolve([]));

    await loadFont('"Klee One"', "日本");

    expect(fontLoadMock).toHaveBeenCalledWith('16px "Klee One"', "日本");
  });

  it("does not reject when the font fails to load", async () => {
    stubFontLoad(() => Promise.reject(new Error("Network error")));

    await expect(loadFont('"Klee One"', "日本")).resolves.toBeUndefined();
  });

  it("stops waiting when the font takes too long to load", async () => {
    vi.useFakeTimers();
    stubFontLoad(() => new Promise(() => {}));

    const loadFontPromise = loadFont('"Klee One"', "日本");

    await vi.advanceTimersByTimeAsync(400);

    await expect(loadFontPromise).resolves.toBeUndefined();
  });
});
