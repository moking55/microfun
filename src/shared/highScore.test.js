import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getHighScore, submitScore } from './highScore.js'

const memoryStorage = (init = {}) => {
  const data = { ...init }
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v) }
  }
}

test('no score yet returns null', () => {
  assert.equal(getHighScore('a', memoryStorage()), null)
})

test('first score is a record and is stored', () => {
  const s = memoryStorage()
  assert.equal(submitScore('a', 10, s), true)
  assert.equal(getHighScore('a', s), 10)
})

test('lower or equal score does not overwrite', () => {
  const s = memoryStorage()
  submitScore('a', 10, s)
  assert.equal(submitScore('a', 5, s), false)
  assert.equal(submitScore('a', 10, s), false)
  assert.equal(getHighScore('a', s), 10)
  assert.equal(submitScore('a', 11, s), true)
  assert.equal(getHighScore('a', s), 11)
})

test('scores are kept per game', () => {
  const s = memoryStorage()
  submitScore('a', 10, s)
  assert.equal(getHighScore('b', s), null)
})

test('corrupt stored value counts as no score and can be replaced', () => {
  const s = memoryStorage({ 'microfun:highscore:a': 'garbage' })
  assert.equal(getHighScore('a', s), null)
  assert.equal(submitScore('a', 3, s), true)
  assert.equal(getHighScore('a', s), 3)
})

test('non-numeric score is rejected', () => {
  const s = memoryStorage()
  assert.equal(submitScore('a', NaN, s), false)
  assert.equal(submitScore('a', '12', s), false)
  assert.equal(getHighScore('a', s), null)
})
