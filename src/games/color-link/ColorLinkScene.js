import Phaser from 'phaser'
import { addBackButton } from '../../shared/backButton.js'
import { FONT } from '../../shared/font.js'
import { submitScore } from '../../shared/highScore.js'
import { generate } from './generate.js'
import { createBoard, startDrag, extend, clearPath, isWon, isComplete, stepToward, colorAt } from './board.js'
import { getLevel, setLevel, boardSize } from './progress.js'

// Red, blue, yellow, green, orange, cyan, pink, purple, brown; tuned for a dark background
const COLORS = [0xff4d4d, 0x3d7bff, 0xffd23f, 0x3ecf5a, 0xff8c1a, 0x3fd8e8, 0xff6fcf, 0x9b5cff, 0xa0703c]
const MARGIN = 20
const TEXT_STYLE = { fontFamily: FONT, color: '#ffffff', padding: { y: 8 } }

export class ColorLinkScene extends Phaser.Scene {
  create() {
    const { width, height } = this.scale
    this.level = getLevel(this.scene.key)
    const puzzle = generate(boardSize(this.level))
    this.solution = puzzle.solution // unused in play; lets dev browser checks solve the board
    this.board = createBoard(puzzle)
    const { size } = this.board

    this.boardPx = width - MARGIN * 2
    this.cell = this.boardPx / size
    this.ox = MARGIN
    this.oy = (height - this.boardPx) / 2
    this.drag = null // { k, down, moved } while a finger is on the board
    this.locked = false

    addBackButton(this)
    this.add.text(width - 32, 56, `ด่าน ${this.level} · ${size}x${size}`, { ...TEXT_STYLE, fontSize: '40px' }).setOrigin(1, 0.5)
    if (this.level === 1) {
      this.add.text(width / 2, this.oy + this.boardPx + 110, 'ลากเชื่อมสีเดียวกัน\nให้เต็มทุกช่อง', {
        ...TEXT_STYLE, fontSize: '44px', align: 'center'
      }).setOrigin(0.5)
    }

    this.gfx = this.add.graphics()
    // Dots are separate shapes so they can pulse when a color is joined
    this.dots = this.board.pairs.map(([a, b], k) => [a, b].map(cell => {
      const { x, y } = this.center(cell)
      return this.add.circle(x, y, this.cell * 0.32, COLORS[k])
    }))
    this.redraw()

    this.input.on('pointerdown', p => this.onDown(p))
    this.input.on('pointermove', p => this.onMove(p))
    this.input.on('pointerup', () => this.onUp())
  }

  center(cell) {
    const s = this.board.size
    return { x: this.ox + (cell % s + 0.5) * this.cell, y: this.oy + (Math.floor(cell / s) + 0.5) * this.cell }
  }

  cellAt(x, y) {
    const s = this.board.size
    const c = Math.floor((x - this.ox) / this.cell), r = Math.floor((y - this.oy) / this.cell)
    return r >= 0 && r < s && c >= 0 && c < s ? r * s + c : null
  }

  onDown(p) {
    if (this.locked) return
    const cell = this.cellAt(p.x, p.y)
    if (cell === null) return
    // Remember the press; whether it draws or erases is decided by moving or lifting
    this.drag = { down: cell, k: -1, moved: false }
  }

  onMove(p) {
    const d = this.drag
    if (!d || !p.isDown || this.locked) return
    const target = this.cellAt(p.x, p.y)
    if (target === null || target === d.down && !d.moved) return
    if (!d.moved) {
      d.moved = true
      d.k = startDrag(this.board, d.down)
    }
    if (d.k === -1) return
    const k = d.k
    const wasDone = isComplete(this.board, k)
    // Walk one cell at a time so a fast finger that skips cells still lays a connected line
    let at = this.board.paths[k].at(-1)
    while (at !== target) {
      const next = stepToward(this.board.size, at, target)
      if (!extend(this.board, k, next)) break
      at = this.board.paths[k].at(-1)
    }
    this.redraw()
    if (!wasDone && isComplete(this.board, k)) this.pulse(k)
    if (isWon(this.board)) this.win()
  }

  onUp() {
    const d = this.drag
    this.drag = null
    if (!d || d.moved || this.locked) return
    // A tap without dragging erases that color's line
    const k = colorAt(this.board, d.down)
    if (k !== -1) { clearPath(this.board, k); this.redraw() }
  }

  redraw() {
    const g = this.gfx.clear()
    const { size } = this.board
    g.fillStyle(0x1f1c30).fillRect(this.ox, this.oy, this.boardPx, this.boardPx)

    this.board.paths.forEach((path, k) => {
      if (!path.length) return
      g.fillStyle(COLORS[k], 0.22)
      for (const cell of path) {
        const s = this.board.size
        g.fillRect(this.ox + (cell % s) * this.cell, this.oy + Math.floor(cell / s) * this.cell, this.cell, this.cell)
      }
      // Thick line through cell centers, with round joints at every cell
      const w = this.cell * 0.34
      g.lineStyle(w, COLORS[k]).fillStyle(COLORS[k])
      path.forEach((cell, i) => {
        const a = this.center(cell)
        g.fillCircle(a.x, a.y, w / 2)
        if (i > 0) {
          const b = this.center(path[i - 1])
          g.lineBetween(b.x, b.y, a.x, a.y)
        }
      })
    })

    g.lineStyle(2, 0x4a4566)
    for (let i = 0; i <= size; i++) {
      const o = i * this.cell
      g.lineBetween(this.ox + o, this.oy, this.ox + o, this.oy + this.boardPx)
      g.lineBetween(this.ox, this.oy + o, this.ox + this.boardPx, this.oy + o)
    }
  }

  pulse(k) {
    this.tweens.add({ targets: this.dots[k], scale: 1.3, duration: 75, yoyo: true })
  }

  win() {
    this.locked = true
    this.drag = null
    // Save before showing the button so leaving to the menu now keeps the progress
    setLevel(this.scene.key, this.level + 1)
    submitScore(this.scene.key, this.level)

    const { width } = this.scale
    this.add.rectangle(width / 2, this.oy + this.boardPx / 2, this.boardPx, 360, 0x000000, 0.6)
    this.add.text(width / 2, this.oy + this.boardPx / 2 - 70, 'ผ่านด่าน!', {
      ...TEXT_STYLE, fontSize: '72px', stroke: '#14121f', strokeThickness: 8
    }).setOrigin(0.5)
    this.add.text(width / 2, this.oy + this.boardPx / 2 + 80, 'ด่านถัดไป', {
      fontFamily: FONT, fontSize: '48px', color: '#14121f', backgroundColor: '#ffd23f', padding: { x: 48, y: 20 }
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', (pointer, x, y, event) => {
        event.stopPropagation()
        this.scene.restart()
      })
  }
}
