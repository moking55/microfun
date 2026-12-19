const DEFAULT_EMOJI = '🎮'

// modules: result of import.meta.glob('./games/*/index.js', { eager: true })
export function buildRegistry(modules, warn = console.warn) {
  const games = []
  for (const [path, mod] of Object.entries(modules)) {
    const id = path.split('/').at(-2)
    const game = mod?.default
    if (!game || typeof game.title !== 'string' || typeof game.scene !== 'function') {
      warn(`[registry] skipped "${id}": index.js must default-export { title, scene }`)
      continue
    }
    games.push({ id, title: game.title, emoji: game.emoji || DEFAULT_EMOJI, scene: game.scene })
  }
  return games.sort((a, b) => a.id.localeCompare(b.id))
}
