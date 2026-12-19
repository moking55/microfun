import { FONT } from '../../shared/font.js'

const ROW_H = 200
const ROW_GAP = 28
const TOP = 280
const MARGIN = 40

// Draws the level list. onPick(level) is called with a 1-based level for open levels only.
export function drawLevelSelect(scene, themes, unlocked, onPick) {
  const { width } = scene.scale
  scene.add.text(width / 2, 200, 'เลือกด่าน', {
    fontFamily: FONT, fontSize: '64px', fontStyle: 'bold', color: '#ffffff',
    stroke: '#3b2412', strokeThickness: 8, padding: { y: 8 }
  }).setOrigin(0.5)

  themes.forEach((theme, i) => {
    const level = i + 1
    const open = level <= unlocked
    const y = TOP + i * (ROW_H + ROW_GAP)

    const row = scene.add.rectangle(MARGIN, y, width - MARGIN * 2, ROW_H, 0x3b2412, open ? 0.85 : 0.45).setOrigin(0)
    const pic = scene.add.image(MARGIN + 30, y + ROW_H / 2, theme.textureKey).setOrigin(0, 0.5).setScale(0.45)
    const label = scene.add.text(width - MARGIN - 30, y + ROW_H / 2, `${level}. ${theme.name}`, {
      fontFamily: FONT, fontSize: '44px', color: '#ffffff', padding: { y: 8 }
    }).setOrigin(1, 0.5)

    if (open) {
      row.setInteractive({ useHandCursor: true }).on('pointerup', (pointer, x, y2, event) => {
        event.stopPropagation()
        onPick(level)
      })
    } else {
      pic.setAlpha(0.3)
      label.setAlpha(0.5)
      scene.add.text(width / 2, y + ROW_H / 2, '🔒', { fontSize: '72px', padding: { y: 12 } }).setOrigin(0.5)
    }
  })
}
