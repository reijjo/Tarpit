export function toggleSelection<T>(selected: T[], value: T, total: number): T[] {
  const next = selected.includes(value)
    ? selected.filter((item) => item !== value)
    : [...selected, value];
  return next.length === total ? [] : next;
}
