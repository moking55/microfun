// Random puzzle that is always solvable: lay lines that fill the board, then keep only their ends.
// Cells are indexes r * size + c. `rand` returns [0, 1) like Math.random (injectable for tests).

const MIN_LEN = 3
const ATTEMPTS = 2000

export const colorRange = size => [size - 1, size] // 5x5: 4-5 colors ... 9x9: 8-9

function neighbors(size, cell) {
  const r = Math.floor(cell / size), c = cell % size, out = []
  if (r > 0) out.push(cell - size)
  if (r < size - 1) out.push(cell + size)
  if (c > 0) out.push(cell - 1)
  if (c < size - 1) out.push(cell + 1)
  return out
}

const pick = (arr, rand) => arr[Math.floor(rand() * arr.length)]

function shuffle(arr, rand) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Join two lines whose ends touch into one; returns null if no end of `a` touches an end of `b`
function join(size, a, b) {
  for (const x of [a, [...a].reverse()]) {
    for (const y of [b, [...b].reverse()]) {
      if (neighbors(size, x.at(-1)).includes(y[0])) return [...x, ...y]
    }
  }
  return null
}

// Merge line i into some other line it touches end-to-end; returns false if none does
function mergeAway(size, paths, i, rand) {
  const others = shuffle(paths.map((_, j) => j).filter(j => j !== i), rand)
  for (const j of others) {
    const joined = join(size, paths[i], paths[j])
    if (joined) {
      paths[j] = joined
      paths.splice(i, 1)
      return true
    }
  }
  return false
}

function tryFill(size, rand, target) {
  const owner = new Array(size * size).fill(-1)
  const paths = []
  const cap = Math.ceil((size * size) / target) + 1
  for (const start of shuffle([...owner.keys()], rand)) {
    if (owner[start] !== -1) continue
    const path = [start]
    owner[start] = paths.length
    while (path.length < cap) {
      const free = neighbors(size, path.at(-1)).filter(n => owner[n] === -1)
      if (!free.length) break
      const next = pick(free, rand)
      owner[next] = paths.length
      path.push(next)
    }
    paths.push(path)
  }

  // Short leftovers must attach to a neighbor line or the board is thrown away
  for (let i = paths.findIndex(p => p.length < MIN_LEN); i !== -1; i = paths.findIndex(p => p.length < MIN_LEN)) {
    if (!mergeAway(size, paths, i, rand)) return null
  }
  // Too many lines: merge random ones until in range (or stuck)
  while (paths.length > target) {
    const order = shuffle(paths.map((_, i) => i), rand)
    if (!order.some(i => mergeAway(size, paths, i, rand))) break
  }
  return paths
}

export function generate(size, rand = Math.random) {
  const [min, max] = colorRange(size)
  let fallback = null
  for (let n = 0; n < ATTEMPTS; n++) {
    const target = min + Math.floor(rand() * (max - min + 1))
    const paths = tryFill(size, rand, target)
    if (!paths) continue
    if (paths.length >= min && paths.length <= max) return toPuzzle(size, paths)
    fallback ??= paths
  }
  // Out of attempts: accept a board with the wrong color count rather than hang
  return toPuzzle(size, fallback ?? straightRows(size))
}

// Last resort that always works: one line per row
const straightRows = size => Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => r * size + c))

const toPuzzle = (size, paths) => ({ size, pairs: paths.map(p => [p[0], p.at(-1)]), solution: paths })
