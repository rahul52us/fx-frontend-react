export const normalizeDateForCompare = (value: any): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const dmy = trimmed.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/);
  if (dmy) {
    const [, day, month, year] = dmy;
    return `${year}-${month}-${day}`;
  }
  const ymd = trimmed.match(/^(\d{4})[./-](\d{2})[./-](\d{2})$/);
  if (ymd) {
    const [, year, month, day] = ymd;
    return `${year}-${month}-${day}`;
  }
  return null;
};

export const pickMatchedFields = (
  original: any,
  updated: any,
  rowId: string
) => {
  const filteredOriginal = Object.keys(updated).reduce((acc: any, key) => {
    if (original?.hasOwnProperty(key)) {
      const origNorm = normalizeDateForCompare(original[key]);
      const updNorm = normalizeDateForCompare(updated[key]);
      acc[key] = origNorm && updNorm ? origNorm : original[key];
    }
    return acc;
  }, {});

  return {
    original: { ...filteredOriginal, rowId },
    updated: { ...updated, rowId },
  };
};
