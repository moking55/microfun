import Phaser from 'phaser'
import { addBackButton } from '../../shared/backButton.js'
import { FONT } from '../../shared/font.js'
import { TOTAL_CUTS, cutPiece, knifeRange, sweepPeriod } from './slice.js'
import breadUrl from './assets/bread.png'
import knifeUrl from './assets/knife.png'
import backgroundUrl from './assets/background.png'

const BREAD_Y = 760         // top edge of the bread image on screen
const LOAF_TOP = 57         // bread.png has transparent padding; the loaf itself spans y 57..162
const LOAF_BOTTOM = 162
const KNIFE_GAP = 12        // space between knife tip and loaf while sweeping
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
    this.piece = { start: 0, width: this.textures.get('bs-bread').getSourceImage().width }

    this.add.image(0, 0, 'bs-bg').setOrigin(0).setDisplaySize(width, height)
    this.bread = this.add.image(0, BREAD_Y, 'bs-bread').setOrigin(0)
    this.breadH = this.bread.height
    this.showPiece()

    this.knife = this.add.image(this.cx, BREAD_Y + LOAF_TOP - KNIFE_GAP, 'bs-knife').setOrigin(0.5, 1)
    this.counter = this.add.text(width - 32, 56, '', { ...TEXT_STYLE, fontSize: '44px' }).setOrigin(1, 0.5)
    this.hint = this.add.text(this.cx, 1080, 'แตะเพื่อตัด', { ...TEXT_STYLE, fontSize: '48px' }).setOrigin(0.5)
    this.updateCounter()
    this.startSweep()

    this.input.on('pointerup', () => this.cut())
    addBackButton(this)
  }

  pieceLeft() {
    return this.cx - this.piece.width / 2
  }

  // Show only this.piece's span of the texture, centred on screen
  showPiece() {
    this.bread.setCrop(this.piece.start, 0, this.piece.width, this.breadH)
    this.bread.x = this.pieceLeft() - this.piece.start
  }

  startSweep() {
    const { min, max } = knifeRange(this.piece.width)
    const left = this.pieceLeft()
    this.knife.x = left + min
    this.sweep = this.tweens.add({
      targets: this.knife,
      x: left + max,
      duration: sweepPeriod(this.cuts) / 2,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1
    })
  }

  updateCounter() {
    this.counter.setText(`ตัด ${this.cuts}/${TOTAL_CUTS}`)
  }

  cut() {
    if (this.busy || this.cuts >= TOTAL_CUTS) return
    this.busy = true
    this.sweep.stop()
    this.hint.setVisible(false)

    const offset = this.knife.x - this.pieceLeft()
    const { kept, dropped, droppedSide } = cutPiece(this.piece, offset)
    const textureX = this.bread.x

    this.tweens.add({
      targets: this.knife,
      y: BREAD_Y + LOAF_BOTTOM + 16,
      duration: 90,
      yoyo: true,
      hold: 40,
      onComplete: () => {
        this.dropPiece(dropped, textureX, droppedSide)
        this.piece = kept
        this.bread.setCrop(kept.start, 0, kept.width, this.breadH)
        this.tweens.add({
          targets: this.bread,
          x: this.pieceLeft() - kept.start,
          duration: 300,
          ease: 'Cubic.Out',
          onComplete: () => this.afterCut()
        })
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

  finish() {
    this.knife.setVisible(false)
    this.add.text(this.cx, 440, 'ตัดครบแล้ว!', { ...TEXT_STYLE, fontSize: '72px' }).setOrigin(0.5)
    this.add.text(this.cx, 1080, 'เล่นอีกครั้ง', {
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
