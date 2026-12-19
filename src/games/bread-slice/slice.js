// Pure slicing rules, no Phaser. A piece is a span of the original bread texture:
// { start, width } in texture pixels.

export const TOTAL_CUTS = 5
const BASE_PERIOD_MS = 1600     // one full left-right-left knife sweep across the screen
const SPEEDUP = 0.85            // each cut makes the sweep 15% faster

// Cut `piece` at `offset` px from its left edge; the smaller part stays, a 50/50 cut keeps the left.
// Returns null when the knife is not over the piece (a miss).
export function cutPiece(piece, offset) {
  if (offset <= 0 || offset >= piece.width) return null
  const leftW = offset
  const rightW = piece.width - offset
  const left = { start: piece.start, width: leftW }
  const right = { start: piece.start + leftW, width: rightW }
  return leftW <= rightW
    ? { kept: left, dropped: right, droppedSide: 'right' }
    : { kept: right, dropped: left, droppedSide: 'left' }
}

export function sweepPeriod(cutsDone) {
  return BASE_PERIOD_MS * SPEEDUP ** cutsDone
}
