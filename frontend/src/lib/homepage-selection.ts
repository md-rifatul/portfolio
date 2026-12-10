/** Explicit choices keep their order; a removed item never reveals an unselected item. */
export function selectHomepageItems<T extends { id: string }>(items: T[], ids: string[], limit: number): T[] {
  const available = new Map(items.map((item) => [item.id, item]));
  const selected = ids.length ? ids.flatMap((id) => available.has(id) ? [available.get(id)!] : []) : items;
  return selected.slice(0, Math.max(0, Math.min(24, Math.floor(limit))));
}
