import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cutPiece } from './slice.js'

test('left part smaller: left kept, right dropped', () => {
  const r = cutPiece({ start: 0, width: 600 }, 200)
  assert.deepEqual(r.kept, { start: 0, width: 200 })
  assert.deepEqual(r.dropped, { start: 200, width: 400 })
  assert.equal(r.droppedSide, 'right')
})

test('right part smaller: right kept with shifted texture start', () => {
  const r = cutPiece({ start: 100, width: 600 }, 450)
  assert.deepEqual(r.kept, { start: 550, width: 150 })
  assert.deepEqual(r.dropped, { start: 100, width: 450 })
  assert.equal(r.droppedSide, 'left')
})

test('exact half keeps the left piece', () => {
  const r = cutPiece({ start: 0, width: 600 }, 300)
  assert.equal(r.droppedSide, 'right')
  assert.equal(r.kept.width, 300)
})

test('knife outside the piece or on its edge is a miss', () => {
  const piece = { start: 0, width: 600 }
  for (const offset of [-50, 0, 600, 700]) assert.equal(cutPiece(piece, offset), null)
})
