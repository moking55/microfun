import Phaser from 'phaser'
import { addBackButton } from '../../shared/backButton.js'
import { FONT } from '../../shared/font.js'
import { TOTAL_CUTS, cutPiece, sweepPeriod } from './slice.js'
import { THEMES } from './themes.js'
import { LEVEL_COUNT, getUnlocked, completeLevel } from './progress.js'
import { drawLevelSelect } from './levelSelect.js'
import knifeUrl from './assets/knife.png'
import backgroundUrl from './assets/background.png'

const BREAD_Y = 760         // top edge of the item image on screen
const KNIFE_GAP = 90        // space between knife tip and item while sweeping
const TEXT_STYLE = { fontFamily: FONT, color: '#ffffff', stroke: '#3b2412', strokeThickness: 8, padding: { y: 8 } }

export class BreadSliceScene extends Phaser.Scene {
  // data.level (1-based) starts that level; without it the level select screen is shown
  init(data) {
    this.level = data?.level ?? null
    // Phaser reuses the previous start() data when the next start passes none, which would drop the
    // player straight into the last level instead of level select; clear it whenever the scene stops.
    this.events.once('shutdown', () => { this.sys.settings.data = {} })
  }

  preload() {
    for (const t of THEMES) this.load.image(t.textureKey, t.url)
    this.load.image('bs-knife', knifeUrl)
    this.load.image('bs-bg', backgroundUrl)
  }

  create() {
    const { width, height } = this.scale
    this.cx = width / 2
    this.add.image(0, 0, 'bs-bg').setOrigin(0).setDisplaySize(width, height)
    addBackButton(this)

    if (this.level === null) {
      drawLevelSelect(this, THEMES, getUnlocked(this.scene.key), level => this.scene.restart({ level }))
      return
    }
    this.startLevel()
  }

  startLevel() {
    const { width } = this.scale
    this.theme = THEMES[this.level - 1]
    this.cuts = 0
    this.busy = false
    this.sweeping = false
    this.dir = 1
    this.piece = { start: 0, width: this.textures.get(this.theme.textureKey).getSourceImage().width }

    // The item image never moves; cuts only crop it, so the kept piece stays where it was
    this.bread = this.add.image(this.cx - this.piece.width / 2, BREAD_Y, this.theme.textureKey).setOrigin(0)
    this.breadH = this.bread.height

    this.guide = this.drawGuide()
    this.knife = this.add.image(0, BREAD_Y + this.theme.top - KNIFE_GAP, 'bs-knife').setOrigin(0.5, 1)
    this.counter = this.add.text(width - 32, 56, '', { ...TEXT_STYLE, fontSize: '44px' }).setOrigin(1, 0.5)
    this.hint = this.add.text(this.cx, 1080, 'แตะเพื่อตัด', { ...TEXT_STYLE, fontSize: '48px' }).setOrigin(0.5)
    this.updateCounter()
    this.startSweep()

    this.input.on('pointerup', () => this.cut())
  }

  // Dashed vertical line showing where the knife will cut; drawn at x=0 and moved with the knife
  drawGuide() {
    const from = BREAD_Y + this.theme.top - KNIFE_GAP
    const to = BREAD_Y + this.theme.bottom + 16
    const g = this.add.graphics().lineStyle(4, 0xffffff, 0.9)
    for (let y = from; y < to; y += 20) g.lineBetween(0, y, 0, Math.min(y + 12, to))
    return g
  }

  // Knife sweeps edge to edge of the screen at constant speed, bouncing at the edges
  update(time, delta) {
    if (!this.knife) return // level select screen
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
    this.counter.setText(`ด่าน ${this.level}  ตัด ${this.cuts}/${TOTAL_CUTS}`)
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
      y: BREAD_Y + this.theme.bottom + 16,
      duration: 110, // longer drop now that the knife rests higher
      yoyo: true,
      hold: 40,
      onComplete: () => {
        if (!result) return this.finishLose() // missed the item: game over
        const { kept, dropped, droppedSide } = result
        this.dropPiece(dropped, textureX, droppedSide)
        this.piece = kept
        this.bread.setCrop(kept.start, 0, kept.width, this.breadH)
        this.time.delayedCall(250, () => this.afterCut()) // let the dropped piece clear before the knife moves again
      }
    })
  }

  dropPiece(piece, textureX, side) {
    const img = this.add.image(textureX, BREAD_Y, this.theme.textureKey).setOrigin(0)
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
    if (this.cuts >= TOTAL_CUTS) return this.finishWin()
    this.busy = false
    this.startSweep()
  }

  finishWin() {
    completeLevel(this.scene.key, this.level)
    const last = this.level >= LEVEL_COUNT
    this.showEnd(last ? 'ผ่านครบทุกด่าน!' : 'ผ่านด่าน!', [
      ...(last ? [] : [['ด่านถัดไป', () => this.scene.restart({ level: this.level + 1 })]]),
      ['เลือกด่าน', () => this.scene.restart()]
    ])
  }

  finishLose() {
    this.showEnd('พลาด!', [
      ['เริ่มใหม่', () => this.scene.restart({ level: this.level })],
      ['เลือกด่าน', () => this.scene.restart()]
    ])
  }

  // busy stays true from cut(), so further taps are ignored until a button is pressed
  showEnd(title, buttons) {
    this.knife.setVisible(false)
    this.add.text(this.cx, 440, title, { ...TEXT_STYLE, fontSize: '72px' }).setOrigin(0.5)
    buttons.forEach(([label, onClick], i) => {
      this.add.text(this.cx, 1030 + i * 130, label, {
        fontFamily: FONT, fontSize: '48px', color: '#3b2412', backgroundColor: '#ffd166', padding: { x: 48, y: 20 }
      })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerup', (pointer, x, y, event) => {
          event.stopPropagation()
          onClick()
        })
    })
  }
}
