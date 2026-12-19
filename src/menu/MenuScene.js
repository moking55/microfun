import Phaser from 'phaser'
import { FONT } from '../shared/font.js'

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('menu')
  }

  create() {
    const { width } = this.scale
    this.add.text(width / 2, 96, 'MicroFun', {
      fontFamily: FONT,
      fontSize: '72px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5)
  }
}
