export const LEVEL_COUNT = 4

const key = id => `microfun:${id}:unlocked`

// Number of levels open (1..LEVEL_COUNT); unreadable or out-of-range values count as 1
export function getUnlocked(id, storage = localStorage) {
  const n = Number(storage.getItem(key(id)))
  return Number.isInteger(n) && n >= 1 && n <= LEVEL_COUNT ? n : 1
}

// Beating level `level` (1-based) opens the next one; replaying an old level changes nothing
export function completeLevel(id, level, storage = localStorage) {
  const next = Math.min(level + 1, LEVEL_COUNT)
  if (next > getUnlocked(id, storage)) storage.setItem(key(id), String(next))
}
