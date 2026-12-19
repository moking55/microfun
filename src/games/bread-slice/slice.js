// Pure slicing rules, no Phaser. A piece is a span of the original bread texture:
// { start, width } in texture pixels.

export const TOTAL_CUTS = 5
export const EDGE_MARGIN = 0.05 // knife stays this fraction away from each edge
const BASE_PERIOD_MS = 1600     // one full left-right-left knife sweep
const SPEEDUP = 0.85            // each cut makes the sweep 15% faster

// Cut `piece` at `offset` px from its left edge; the smaller part stays, a 50/50 cut keeps the left
export function cutPiece(piece, offset) {
  const leftW = offset
  const rightW = piece.width - offset
  const left = { start: piece.start, width: leftW }
  const right = { start: piece.start + leftW, width: rightW }
  return leftW <= rightW
    ? { kept: left, dropped: right, droppedSide: 'right' }
    : { kept: right, dropped: left, droppedSide: 'left' }
}

// Offsets (from piece left) the knife sweeps between
export function knifeRange(width) {
  return { min: width * EDGE_MARGIN, max: width * (1 - EDGE_MARGIN) }
}

export function sweepPeriod(cutsDone) {
  return BASE_PERIOD_MS * SPEEDUP ** cutsDone
}
