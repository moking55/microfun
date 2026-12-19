import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cutPiece, knifeRange, sweepPeriod } from './slice.js'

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

test('knife never reaches the outer 5% of the piece', () => {
  assert.deepEqual(knifeRange(600), { min: 30, max: 570 })
  // worst-case cut at the range edge still leaves 5%
  const r = cutPiece({ start: 0, width: 600 }, knifeRange(600).min)
  assert.equal(r.kept.width, 30)
})

test('sweep gets 15% faster per cut', () => {
  assert.equal(sweepPeriod(0), 1600)
  assert.ok(Math.abs(sweepPeriod(1) - 1360) < 1e-9)
  assert.ok(sweepPeriod(4) < sweepPeriod(3))
})
