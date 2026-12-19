const key = id => `microfun:${id}:level`

// Current level (1-based); unreadable or < 1 counts as 1
export function getLevel(id, storage = localStorage) {
  const n = Number(storage.getItem(key(id)))
  return Number.isInteger(n) && n >= 1 ? n : 1
}

export function setLevel(id, level, storage = localStorage) {
  storage.setItem(key(id), String(level))
}

// 5x5 for levels 1-3, one bigger every 3 levels, capped at 9x9 (level 13+)
export const boardSize = level => Math.min(5 + Math.floor((level - 1) / 3), 9)
