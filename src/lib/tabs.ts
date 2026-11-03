/** Move a tablist by arrow keys. Returns null when the key is not a tab key. */
export function nextTab<T extends string>(ids: readonly T[], current: T, key: string): T | null {
  const index = ids.indexOf(current)
  if (index < 0) return null
  if (key === "ArrowRight" || key === "ArrowDown") return ids[(index + 1) % ids.length] ?? null
  if (key === "ArrowLeft" || key === "ArrowUp") return ids[(index - 1 + ids.length) % ids.length] ?? null
  if (key === "Home") return ids[0] ?? null
  if (key === "End") return ids.at(-1) ?? null
  return null
}
