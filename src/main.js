import Phaser from 'phaser'
import { MenuScene } from './menu/MenuScene.js'
import { buildRegistry } from './registry.js'

// 720x1280 (not 360x640) so FIT downscales on 2x phones instead of upscaling into blur
export const GAME_WIDTH = 720
export const GAME_HEIGHT = 1280

const games = buildRegistry(import.meta.glob('./games/*/index.js', { eager: true }))

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#14121f',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  scene: [MenuScene]
})

// Folder name is the scene key; scenes start only when picked from the menu
for (const { id, scene } of games) game.scene.add(id, scene, false)
game.registry.set('games', games)
if (import.meta.env.DEV) window.__game = game // lets browser checks drive scenes; stripped from production builds
