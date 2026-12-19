import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildRegistry } from './registry.js'

class FakeScene {}

test('builds games from folder names, sorted, with default emoji', () => {
  const games = buildRegistry({
    './games/zebra/index.js': { default: { title: 'Z', scene: FakeScene } },
    './games/apple/index.js': { default: { title: 'A', emoji: '🍎', scene: FakeScene } }
  })
  assert.deepEqual(games.map(g => [g.id, g.title, g.emoji]), [
    ['apple', 'A', '🍎'],
    ['zebra', 'Z', '🎮']
  ])
  assert.equal(games[0].scene, FakeScene)
})

test('skips malformed modules with a warning instead of throwing', () => {
  const warnings = []
  const games = buildRegistry({
    './games/no-default/index.js': {},
    './games/no-title/index.js': { default: { scene: FakeScene } },
    './games/no-scene/index.js': { default: { title: 'X' } },
    './games/ok/index.js': { default: { title: 'OK', scene: FakeScene } }
  }, msg => warnings.push(msg))
  assert.deepEqual(games.map(g => g.id), ['ok'])
  assert.equal(warnings.length, 3)
  assert.match(warnings[0], /no-default/)
})

test('empty games folder gives empty list', () => {
  assert.deepEqual(buildRegistry({}), [])
})
