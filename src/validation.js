export function parseReferenceString(value) {
  const tokens = value.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) throw new Error("Enter at least one page number.");
  if (tokens.length > 100) throw new Error("Use 100 page requests or fewer.");

  const pages = tokens.map((token) => {
    if (!/^\d+$/.test(token)) throw new Error(`“${token}” is not a non-negative whole number.`);
    const page = Number(token);
    if (!Number.isSafeInteger(page)) throw new Error("Page numbers must be safe whole numbers.");
    return page;
  });
  return pages;
}

export function parseFrameCount(value) {
  const frameCount = Number(value);
  if (!Number.isInteger(frameCount) || frameCount < 1 || frameCount > 12) {
    throw new Error("Choose between 1 and 12 frames.");
  }
  return frameCount;
}
