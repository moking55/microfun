const key = id => `microfun:highscore:${id}`

// Returns the best score for a game, or null if never played (or stored value is unreadable)
export function getHighScore(id, storage = localStorage) {
  const raw = storage.getItem(key(id))
  if (raw === null) return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
}

// Saves score only if it beats the stored best; returns true on a new record
export function submitScore(id, score, storage = localStorage) {
  if (!Number.isFinite(score)) return false
  const best = getHighScore(id, storage)
  if (best !== null && score <= best) return false
  storage.setItem(key(id), String(score))
  return true
}
