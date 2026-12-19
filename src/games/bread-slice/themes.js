import breadUrl from './assets/bread.png'
import goldUrl from './assets/gold.png'
import carrotUrl from './assets/carrot.png'
import squishyUrl from './assets/squishy.png'

// top/bottom: rows of the image where the body is solid (measured from the PNGs), so the knife tip
// and cut guide line up with the real edge of the item rather than the transparent padding.
export const THEMES = [
  { id: 'bread', name: 'ตัดขนมปัง', textureKey: 'bs-bread', url: breadUrl, top: 57, bottom: 162 },
  { id: 'gold', name: 'ตัดทอง', textureKey: 'bs-gold', url: goldUrl, top: 58, bottom: 160 },
  { id: 'carrot', name: 'ตัดผัก', textureKey: 'bs-carrot', url: carrotUrl, top: 67, bottom: 152 },
  { id: 'squishy', name: 'ตัดสกุชชี่', textureKey: 'bs-squishy', url: squishyUrl, top: 57, bottom: 161 }
]
