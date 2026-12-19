import Phaser from 'phaser'
import { MenuScene } from './menu/MenuScene.js'

// Logical screen size; every scene lays out from this.scale.width/height, never fixed numbers
// 720x1280 (not 360x640) so FIT downscales on 2x phones instead of upscaling into blur
export const GAME_WIDTH = 720
export const GAME_HEIGHT = 1280

new Phaser.Game({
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
