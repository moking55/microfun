import Phaser from 'phaser'
import { addBackButton } from '../../shared/backButton.js'
import { FONT } from '../../shared/font.js'
import { TOTAL_CUTS, cutPiece, sweepPeriod } from './slice.js'
import breadUrl from './assets/bread.png'
import knifeUrl from './assets/knife.png'
import backgroundUrl from './assets/background.png'

const BREAD_Y = 760         // top edge of the bread image on screen
const LOAF_TOP = 57         // bread.png has transparent padding; the loaf itself spans y 57..162
const LOAF_BOTTOM = 162
const KNIFE_GAP = 90        // space between knife tip and loaf while sweeping
const TEXT_STYLE = { fontFamily: FONT, color: '#ffffff', stroke: '#3b2412', strokeThickness: 8, padding: { y: 8 } }

export class BreadSliceScene extends Phaser.Scene {
  preload() {
    this.load.image('bs-bread', breadUrl)
    this.load.image('bs-knife', knifeUrl)
    this.load.image('bs-bg', backgroundUrl)
  }

  create() {
    const { width, height } = this.scale
    this.cx = width / 2
    this.cuts = 0
    this.busy = false
    this.sweeping = false
    this.dir = 1
    this.piece = { start: 0, width: this.textures.get('bs-bread').getSourceImage().width }

    this.add.image(0, 0, 'bs-bg').setOrigin(0).setDisplaySize(width, height)
    // The bread image never moves; cuts only crop it, so the kept piece stays where it was
    this.bread = this.add.image(this.cx - this.piece.width / 2, BREAD_Y, 'bs-bread').setOrigin(0)
    this.breadH = this.bread.height

    this.guide = this.drawGuide()
    this.knife = this.add.image(0, BREAD_Y + LOAF_TOP - KNIFE_GAP, 'bs-knife').setOrigin(0.5, 1)
    this.counter = this.add.text(width - 32, 56, '', { ...TEXT_STYLE, fontSize: '44px' }).setOrigin(1, 0.5)
    this.hint = this.add.text(this.cx, 1080, 'แตะเพื่อตัด', { ...TEXT_STYLE, fontSize: '48px' }).setOrigin(0.5)
    this.updateCounter()
    this.startSweep()

    this.input.on('pointerup', () => this.cut())
    addBackButton(this)
  }

  // Dashed vertical line showing where the knife will cut; drawn at x=0 and moved with the knife
  drawGuide() {
    const g = this.add.graphics().lineStyle(4, 0xffffff, 0.9)
    for (let y = BREAD_Y + LOAF_TOP - KNIFE_GAP; y < BREAD_Y + LOAF_BOTTOM + 16; y += 20) {
      g.lineBetween(0, y, 0, Math.min(y + 12, BREAD_Y + LOAF_BOTTOM + 16))
    }
    return g
  }

  // Knife sweeps edge to edge of the screen at constant speed, bouncing at the edges
  update(time, delta) {
    if (this.sweeping) {
      const { width } = this.scale
      const speed = (2 * width) / sweepPeriod(this.cuts) // px per ms
      let x = this.knife.x + this.dir * speed * delta
      if (x >= width) { x = 2 * width - x; this.dir = -1 }
      if (x <= 0) { x = -x; this.dir = 1 }
      this.knife.x = x
    }
    this.guide.x = this.knife.x
  }

  pieceLeft() {
    return this.bread.x + this.piece.start
  }

  startSweep() {
    this.sweeping = true
    this.guide.setVisible(true)
  }

  updateCounter() {
    this.counter.setText(`ตัด ${this.cuts}/${TOTAL_CUTS}`)
  }

  cut() {
    if (this.busy || this.cuts >= TOTAL_CUTS) return
    this.busy = true
    this.sweeping = false
    this.hint.setVisible(false)
    this.guide.setVisible(false)

    const result = cutPiece(this.piece, this.knife.x - this.pieceLeft())
    const textureX = this.bread.x

    this.tweens.add({
      targets: this.knife,
      y: BREAD_Y + LOAF_BOTTOM + 16,
      duration: 110, // longer drop now that the knife rests higher
      yoyo: true,
      hold: 40,
      onComplete: () => {
        if (!result) return this.finish('พลาด!', 'เริ่มใหม่') // missed the bread: game over
        const { kept, dropped, droppedSide } = result
        this.dropPiece(dropped, textureX, droppedSide)
        this.piece = kept
        this.bread.setCrop(kept.start, 0, kept.width, this.breadH)
        this.time.delayedCall(250, () => this.afterCut()) // let the dropped piece clear before the knife moves again
      }
    })
  }

  dropPiece(piece, textureX, side) {
    const img = this.add.image(textureX, BREAD_Y, 'bs-bread').setOrigin(0)
      .setCrop(piece.start, 0, piece.width, this.breadH)
    this.tweens.add({
      targets: img,
      y: this.scale.height + 200,
      x: textureX + (side === 'left' ? -120 : 120),
      angle: side === 'left' ? -18 : 18,
      alpha: 0,
      duration: 500,
      ease: 'Quad.In',
      onComplete: () => img.destroy()
    })
  }

  afterCut() {
    this.cuts++
    this.updateCounter()
    if (this.cuts >= TOTAL_CUTS) return this.finish()
    this.busy = false
    this.startSweep()
  }

  // busy stays true from cut(), so further taps are ignored until restart
  finish(title = 'ตัดครบแล้ว!', buttonLabel = 'เล่นอีกครั้ง') {
    this.knife.setVisible(false)
    this.add.text(this.cx, 440, title, { ...TEXT_STYLE, fontSize: '72px' }).setOrigin(0.5)
    this.add.text(this.cx, 1080, buttonLabel, {
      fontFamily: FONT, fontSize: '48px', color: '#3b2412', backgroundColor: '#ffd166', padding: { x: 48, y: 20 }
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', (pointer, x, y, event) => {
        event.stopPropagation()
        this.scene.restart()
      })
  }
}
