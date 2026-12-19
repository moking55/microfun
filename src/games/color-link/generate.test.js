import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generate, colorRange } from './generate.js'
import { createBoard, extend, isWon, isAdjacent } from './board.js'

// Small seeded PRNG (mulberry32) so failures are reproducible
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEEDS = 40

for (let size = 5; size <= 9; size++) {
  test(`${size}x${size} puzzles are valid and solvable`, () => {
    const [min, max] = colorRange(size)
    for (let seed = 1; seed <= SEEDS; seed++) {
      const p = generate(size, seeded(seed))
      const msg = `size ${size} seed ${seed}`
      assert.ok(p.pairs.length >= min && p.pairs.length <= max, `${msg}: ${p.pairs.length} colors`)

      // Solution covers every cell exactly once with lines of length >= 3 stepping orthogonally
      const all = p.solution.flat()
      assert.equal(all.length, size * size, msg)
      assert.equal(new Set(all).size, size * size, msg)
      for (const line of p.solution) {
        assert.ok(line.length >= 3, `${msg}: short line`)
        for (let i = 1; i < line.length; i++) assert.ok(isAdjacent(size, line[i - 1], line[i]), msg)
      }

      // Dots are the line ends, two per color, no cell shared
      const dots = p.pairs.flat()
      assert.equal(new Set(dots).size, dots.length, msg)
      p.pairs.forEach(([a, b], k) => assert.deepEqual([a, b], [p.solution[k][0], p.solution[k].at(-1)], msg))

      // Playing the solution through board.js wins
      const board = createBoard(p)
      p.solution.forEach((line, k) => {
        board.paths[k] = [line[0]]
        for (const cell of line.slice(1)) assert.ok(extend(board, k, cell), msg)
      })
      assert.ok(isWon(board), msg)
    }
  })
}

test('a 9x9 puzzle generates quickly', () => {
  const rand = seeded(99)
  const t0 = performance.now()
  for (let i = 0; i < 20; i++) generate(9, rand)
  const each = (performance.now() - t0) / 20
  assert.ok(each < 50, `${each.toFixed(1)}ms per 9x9 puzzle`)
})
