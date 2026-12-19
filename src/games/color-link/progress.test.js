import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getLevel, setLevel, boardSize } from './progress.js'

const memoryStorage = (init = {}) => {
  const data = { ...init }
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v) }
  }
}

test('starts at level 1', () => {
  assert.equal(getLevel('g', memoryStorage()), 1)
})

test('saved level is read back, per game id', () => {
  const s = memoryStorage()
  setLevel('g', 7, s)
  assert.equal(getLevel('g', s), 7)
  assert.equal(getLevel('other', s), 1)
})

test('corrupt or out-of-range stored values count as 1', () => {
  for (const bad of ['garbage', '0', '-3', '2.5', '']) {
    assert.equal(getLevel('g', memoryStorage({ 'microfun:g:level': bad })), 1, bad)
  }
})

test('board grows every 3 levels from 5 and stops at 9', () => {
  const sizes = Array.from({ length: 16 }, (_, i) => boardSize(i + 1))
  assert.deepEqual(sizes, [5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 9])
  assert.equal(boardSize(500), 9)
})
