import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createBoard, startDrag, extend, clearPath, isWon, isComplete, stepToward, colorAt } from './board.js'

// 3x3 board   0 1 2    color 0: dots 0 and 3, solved by 0,1,2,5,4,3
//             3 4 5    color 1: dots 6 and 8, solved by 6,7,8
//             6 7 8
const puzzle = { size: 3, pairs: [[0, 3], [6, 8]] }

function draw(board, cells) {
  const k = startDrag(board, cells[0])
  for (const c of cells.slice(1)) extend(board, k, c)
  return k
}

test('drag from a dot draws a line through adjacent cells', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 2])
  assert.deepEqual(b.paths[0], [0, 1, 2])
})

test('cannot jump to a non-adjacent cell', () => {
  const b = createBoard(puzzle)
  const k = startDrag(b, 0)
  assert.equal(extend(b, k, 2), false)
  assert.deepEqual(b.paths[0], [0])
})

test('other color dots and lines block the way', () => {
  const b = createBoard(puzzle)
  draw(b, [6, 7])
  const k = startDrag(b, 3)
  assert.equal(extend(b, k, 6), false, 'other dot')
  assert.equal(extend(b, k, 4), true)
  assert.equal(extend(b, k, 7), false, 'other line')
  assert.deepEqual(b.paths[0], [3, 4])
  assert.deepEqual(b.paths[1], [6, 7], 'blocked line is untouched')
})

test('dragging back over the line shrinks it', () => {
  const b = createBoard(puzzle)
  const k = draw(b, [0, 1, 2, 5])
  extend(b, k, 2)
  assert.deepEqual(b.paths[0], [0, 1, 2])
})

test('line stops once it reaches its pair', () => {
  const b = createBoard(puzzle)
  const k = draw(b, [6, 7, 8])
  assert.ok(isComplete(b, k))
  assert.equal(extend(b, k, 5), false)
  assert.deepEqual(b.paths[1], [6, 7, 8])
})

test('drag continues from a loose line end, not from a finished one or the middle', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 2])
  assert.equal(startDrag(b, 2), 0, 'loose end')
  assert.equal(startDrag(b, 1), -1, 'middle')
  draw(b, [6, 7, 8])
  assert.equal(startDrag(b, 4), -1, 'empty cell')
})

test('starting again from a dot restarts that line', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 2])
  startDrag(b, 3)
  assert.deepEqual(b.paths[0], [3])
})

test('clearPath removes the whole line', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 2])
  assert.equal(colorAt(b, 1), 0)
  clearPath(b, 0)
  assert.deepEqual(b.paths[0], [])
  assert.equal(colorAt(b, 1), -1)
})

test('all pairs joined but board not full is not a win', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 4, 3])
  draw(b, [6, 7, 8])
  assert.ok(isComplete(b, 0) && isComplete(b, 1))
  assert.equal(isWon(b), false)
})

test('all pairs joined and board full wins', () => {
  const b = createBoard(puzzle)
  draw(b, [0, 1, 2, 5, 4, 3])
  draw(b, [6, 7, 8])
  assert.equal(isWon(b), true)
})

test('stepToward walks one orthogonal cell toward the target', () => {
  assert.equal(stepToward(3, 0, 8), 3) // tie: rows first
  assert.equal(stepToward(3, 0, 2), 1)
  assert.equal(stepToward(3, 8, 6), 7)
  assert.equal(stepToward(3, 4, 4), 4)
})
