import Phaser from 'phaser'
import { FONT } from '../shared/font.js'
import { getHighScore } from '../shared/highScore.js'

const HEADER_H = 200
const MARGIN = 32
const GAP = 24
const CARD_H = 300
const TAP_SLOP = 20 // game px (~10 CSS px on a phone at 720 wide) a finger may move and still count as a tap

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('menu')
  }

  create() {
    const { width, height } = this.scale
    const games = this.registry.get('games') ?? []
    const cam = this.cameras.main
    cam.setScroll(0, 0)

    // Header stays put while cards scroll beneath it
    this.add.rectangle(0, 0, width, HEADER_H, 0x14121f).setOrigin(0).setScrollFactor(0).setDepth(10)
    this.add.text(width / 2, 96, 'MicroFun', {
      fontFamily: FONT, fontSize: '72px', fontStyle: 'bold', color: '#ffffff', padding: { y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(11)

    if (games.length === 0) {
      this.add.text(width / 2, height / 2, 'ยังไม่มีเกม', {
        fontFamily: FONT, fontSize: '40px', color: '#8a86a8', padding: { y: 8 }
      }).setOrigin(0.5)
      return
    }

    const cardW = (width - MARGIN * 2 - GAP) / 2
    games.forEach((g, i) => {
      const x = MARGIN + (i % 2) * (cardW + GAP)
      const y = HEADER_H + Math.floor(i / 2) * (CARD_H + GAP)
      const cx = x + cardW / 2
      this.add.rectangle(x, y, cardW, CARD_H, 0x2a2640).setOrigin(0)
        .setInteractive({ useHandCursor: true })
        .on('pointerup', pointer => {
          if (pointer.getDistance() < TAP_SLOP) this.scene.start(g.id)
        })
      this.add.text(cx, y + 110, g.emoji, { fontSize: '110px', padding: { y: 16 } }).setOrigin(0.5)
      this.add.text(cx, y + 215, g.title, {
        fontFamily: FONT, fontSize: '34px', color: '#ffffff', padding: { y: 8 },
        align: 'center', wordWrap: { width: cardW - 24 }
      }).setOrigin(0.5)
      const best = getHighScore(g.id)
      if (best !== null) {
        this.add.text(cx, y + 272, `★ ${best}`, {
          fontFamily: FONT, fontSize: '30px', color: '#ffd166', padding: { y: 6 }
        }).setOrigin(0.5)
      }
    })

    const rows = Math.ceil(games.length / 2)
    const contentBottom = HEADER_H + rows * (CARD_H + GAP) + MARGIN
    const maxScroll = Math.max(0, contentBottom - height)
    const scrollTo = y => cam.setScroll(0, Phaser.Math.Clamp(y, 0, maxScroll))

    let startScroll = 0
    this.input.on('pointerdown', () => { startScroll = cam.scrollY })
    this.input.on('pointermove', pointer => {
      if (pointer.isDown) scrollTo(startScroll - (pointer.y - pointer.downY))
    })
    this.input.on('wheel', (pointer, objects, dx, dy) => scrollTo(cam.scrollY + dy))
  }
}
