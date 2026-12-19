import { FONT } from './font.js'

// Fixed top-left button that returns to the menu; call from a game's create()
export function addBackButton(scene) {
  return scene.add.text(24, 24, '‹ เมนู', {
    fontFamily: FONT,
    fontSize: '36px',
    color: '#ffffff',
    backgroundColor: '#00000066',
    padding: { x: 20, y: 12 }
  })
    .setScrollFactor(0)
    .setDepth(1000)
    .setInteractive({ useHandCursor: true })
    .on('pointerup', (pointer, x, y, event) => {
      event.stopPropagation() // keep the game's own scene-wide tap handler from counting this tap
      scene.scene.start('menu')
    })
}
