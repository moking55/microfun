import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getUnlocked, completeLevel, LEVEL_COUNT } from './progress.js'

const memoryStorage = (init = {}) => {
  const data = { ...init }
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v) }
  }
}

test('starts with only level 1 open', () => {
  assert.equal(getUnlocked('g', memoryStorage()), 1)
})

test('beating level N opens N+1', () => {
  const s = memoryStorage()
  completeLevel('g', 1, s)
  assert.equal(getUnlocked('g', s), 2)
  completeLevel('g', 2, s)
  assert.equal(getUnlocked('g', s), 3)
})

test('replaying an older level never lowers progress', () => {
  const s = memoryStorage()
  completeLevel('g', 1, s)
  completeLevel('g', 2, s)
  completeLevel('g', 1, s)
  assert.equal(getUnlocked('g', s), 3)
})

test('never exceeds the last level', () => {
  const s = memoryStorage()
  completeLevel('g', LEVEL_COUNT, s)
  assert.equal(getUnlocked('g', s), LEVEL_COUNT)
})

test('corrupt or out-of-range stored values count as 1', () => {
  for (const bad of ['garbage', '0', '-3', '99', '2.5', '']) {
    assert.equal(getUnlocked('g', memoryStorage({ 'microfun:g:unlocked': bad })), 1, bad)
  }
})

test('progress is kept per game id', () => {
  const s = memoryStorage()
  completeLevel('a', 1, s)
  assert.equal(getUnlocked('b', s), 1)
})
