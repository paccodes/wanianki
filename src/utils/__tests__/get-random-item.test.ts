import { afterEach, describe, expect, it, vi } from "vitest";

import { getRandomItem } from "../get-random-item";

describe("getRandomItem", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("can return the first and the last item", () => {
    const random = vi.spyOn(Math, "random");

    random.mockReturnValue(0);
    expect(getRandomItem(["a", "b", "c"])).toBe("a");

    random.mockReturnValue(0.999);
    expect(getRandomItem(["a", "b", "c"])).toBe("c");
  });

  it("never returns the excluded item", () => {
    const random = vi.spyOn(Math, "random");

    for (const value of [0, 0.25, 0.5, 0.75, 0.999]) {
      random.mockReturnValue(value);

      expect(getRandomItem(["a", "b", "c"], "b")).not.toBe("b");
    }
  });

  it("returns undefined when there is nothing to pick from", () => {
    expect(getRandomItem([])).toBeUndefined();
    expect(getRandomItem(["a"], "a")).toBeUndefined();
  });

  it("does not mutate the original array", () => {
    const items = ["a", "b", "c"];

    getRandomItem(items, "a");

    expect(items).toEqual(["a", "b", "c"]);
  });
});
