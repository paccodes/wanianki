export const getRandomItem = <T>(
  items: T[],
  excludedItem?: T,
): T | undefined => {
  const candidates = items.filter((item) => item !== excludedItem);

  return candidates[Math.floor(Math.random() * candidates.length)];
};
