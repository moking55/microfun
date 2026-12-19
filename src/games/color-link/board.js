// Play state for one puzzle. Cells are indexes r * size + c.
// paths[k] is the line drawn for color k: starts at one of its dots, empty when not drawn.

export function createBoard({ size, pairs }) {
  const dotColor = new Map()
  pairs.forEach(([a, b], k) => { dotColor.set(a, k); dotColor.set(b, k) })
  return { size, pairs, dotColor, paths: pairs.map(() => []) }
}

export function isAdjacent(size, a, b) {
  const dr = Math.abs(Math.floor(a / size) - Math.floor(b / size))
  const dc = Math.abs((a % size) - (b % size))
  return dr + dc === 1
}

// Next cell one orthogonal step from `from` toward `to` (bigger gap first); for fingers that skip cells
export function stepToward(size, from, to) {
  const dr = Math.floor(to / size) - Math.floor(from / size)
  const dc = (to % size) - (from % size)
  if (dr === 0 && dc === 0) return from
  if (Math.abs(dr) >= Math.abs(dc)) return from + Math.sign(dr) * size
  return from + Math.sign(dc)
}

// Color whose dot or line occupies the cell, or -1
export function colorAt(board, cell) {
  if (board.dotColor.has(cell)) return board.dotColor.get(cell)
  return board.paths.findIndex(p => p.includes(cell))
}

export function isComplete(board, k) {
  const p = board.paths[k]
  const [a, b] = board.pairs[k]
  return p.length > 1 && (p.at(-1) === a || p.at(-1) === b) && p[0] !== p.at(-1)
}

// Begin a drag on `cell`; returns the color being drawn or -1 if a drag can't start here.
// A dot restarts its color's line; the loose end of an unfinished line continues it.
export function startDrag(board, cell) {
  if (board.dotColor.has(cell)) {
    const k = board.dotColor.get(cell)
    board.paths[k] = [cell]
    return k
  }
  const k = board.paths.findIndex(p => p.at(-1) === cell)
  return k !== -1 && !isComplete(board, k) ? k : -1
}

// Move color k's line end into an adjacent cell; returns false if blocked
export function extend(board, k, cell) {
  const path = board.paths[k]
  if (!path.length || !isAdjacent(board.size, path.at(-1), cell)) return false
  const own = path.indexOf(cell)
  if (own !== -1) { path.length = own + 1; return true } // dragging back over the line shrinks it
  if (isComplete(board, k)) return false
  if (colorAt(board, cell) !== -1 && board.dotColor.get(cell) !== k) return false // other color blocks
  path.push(cell)
  return true
}

export function clearPath(board, k) {
  board.paths[k] = []
}

// Every pair joined and every cell covered (lines never overlap, so counting is enough)
export function isWon(board) {
  if (!board.paths.every((_, k) => isComplete(board, k))) return false
  return board.paths.reduce((n, p) => n + p.length, 0) === board.size * board.size
}
