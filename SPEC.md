# Spec: MicroFun — พื้นฐาน (ยังไม่มีเกม)

ที่มา: [docs/ideas/minigame-hub.md](docs/ideas/minigame-hub.md)

## Objective
สร้างโครงเว็บ PWA ที่พร้อมรับเกม: เปิดมาเจอเมนู, เมนูแสดงเกมทุกเกมที่อยู่ใน `src/games/`,
แตะแล้วเข้าเกม, กดกลับเมนูได้, ติดตั้งลงมือถือและเปิด offline ได้

ผู้ใช้: เจ้าของโปรเจกต์คนเดียว เล่นบนมือถือจอแนวตั้ง
สำเร็จ = เพิ่มเกมใหม่ได้โดยสร้าง folder เดียว ไม่แก้ไฟล์อื่น

ขอบเขตรอบนี้ไม่รวมตัวเกมใดๆ

## สมมติฐาน
1. JavaScript ล้วน (ES modules) ไม่ใช้ TypeScript
2. จอ logical 720x1280 แนวตั้ง ขยายแบบ FIT จัดกลาง (desktop เห็นเป็นกรอบแนวตั้ง)
   เดิม 360x640 เปลี่ยนเมื่อ 2026-12-20: Phaser 4 ไม่มี resolution setting ขนาดเล็กจะถูกขยายจนเบลอบนจอ DPR 2-3
   ค่าอยู่ใน `GAME_WIDTH` / `GAME_HEIGHT` ใน `src/main.js` scene จัด layout จาก `this.scale.width/height`
3. กราฟิกของ shell (เมนู, ปุ่ม) วาดด้วยโค้ด รูปของแต่ละเกมสร้างโดย Codex CLI ในเครื่อง เก็บใน `src/games/<id>/assets/` (เจ้าของกำหนด 2026-12-20)
4. Phaser 4 ใช้ Scene API แบบเดียวกับ Phaser 3 — ยังไม่ได้ยืนยันจากเอกสาร จะตรวจตอนเริ่มเขียน
5. ข้อมูลเก็บใน localStorage ของเครื่องเท่านั้น
6. ภาษาใน UI เป็นไทย
7. ชื่อแอป (หัวเมนู, manifest, หน้าจอ home): "MicroFun"

## เมนู
การ์ด 2 คอลัมน์ เลื่อนขึ้นลงได้เมื่อเกมเกินจอ แต่ละการ์ดแสดง emoji ใหญ่, ชื่อเกม, คะแนนสูงสุด (ไม่แสดงถ้ายังไม่เคยเล่น)
เรียงตามชื่อ folder

## Tech Stack
ตรวจจาก npm registry วันที่ 2026-12-20; เครื่องนี้มี Node v24.19.0, npm 11.17.0

| | เวอร์ชัน | หน้าที่ |
|---|---|---|
| phaser | 4.3.0 | game loop, scene, input, scale |
| vite | 8.4.4 | dev server, build, `import.meta.glob` |
| vite-plugin-pwa | 2.0.0 | manifest + service worker (รองรับ vite ^8) |

ไม่มี dependency อื่น

## Commands
```
Dev (เปิดจากมือถือใน WiFi เดียวกันได้):  npm run dev -- --host
Build:                                    npm run build
Preview ผล build (ทดสอบ PWA):             npm run preview
Test:                                     npm test        (= node --test)
```

## Project Structure
```
index.html
vite.config.js        ตั้งค่า PWA, base: './'
public/               icon PWA 192 และ 512
scripts/make-icons.js สร้าง icon ใหม่: node scripts/make-icons.js
src/
  main.js             สร้าง Phaser.Game, ลงทะเบียน scene จาก registry
  registry.js         แปลงผล import.meta.glob เป็นรายการเกม
  registry.test.js
  menu/MenuScene.js   หน้าเลือกเกม
  shared/
    backButton.js     ปุ่มกลับเมนู ใช้ได้ทุกเกม
    highScore.js      get/set คะแนนสูงสุดต่อเกม (localStorage)
  games/              ว่างในรอบนี้
    <id>/index.js     1 folder = 1 เกม
docs/ideas/           เอกสารไอเดีย
```

## สัญญาของเกม
`src/games/<id>/index.js` ต้อง default export:
```js
export default { title: 'ตัดขนมปัง', emoji: '🍞', scene: BreadSliceScene }
```
- `emoji` = รูปบนการ์ดในเมนู ไม่ใส่ได้ จะใช้ 🎮 แทน
- `<id>` = ชื่อ folder (kebab-case) ใช้เป็น scene key และ key ของ high score
- `scene` = class ที่ extends `Phaser.Scene`
- ส่งคะแนนด้วย `submitScore(this.scene.key, score)` ห้าม hardcode id (scene key = ชื่อ folder เสมอ copy folder แล้วคะแนนไม่ไปผิดการ์ด)
- Listener ระดับ scene (`this.input.on('pointerup')`) ไม่ได้รับการแตะปุ่มกลับ เพราะปุ่มเรียก `stopPropagation()`
- Folder ที่ export ผิดรูปแบบ: ข้าม ไม่แสดงในเมนู และ `console.warn` ชื่อ folder

## Code Style
```js
// src/games/bread-slice/index.js
import Phaser from 'phaser'
import { addBackButton } from '../../shared/backButton.js'

class BreadSliceScene extends Phaser.Scene {
  create() {
    addBackButton(this)
  }
}

export default { title: 'ตัดขนมปัง', emoji: '🍞', scene: BreadSliceScene }
```
- ES modules, ไม่มี semicolon, single quote, เยื้อง 2 ช่อง
- ไฟล์ class ใช้ PascalCase, ไฟล์อื่นและ folder เกมใช้ camelCase / kebab-case
- เกมห้าม import ข้ามเกม ใช้ร่วมได้เฉพาะจาก `shared/`
- Comment เฉพาะเหตุผลที่โค้ดบอกเองไม่ได้

## Testing Strategy
- Unit: `node --test` ไม่มี framework ทดสอบ `registry.js` (แปลงรายการ, ข้ามตัวผิดรูปแบบ) และ `highScore.js`
- Scene, เมนู, PWA: ตรวจด้วยมือในเบราว์เซอร์ตาม Success Criteria ไม่เขียน automated test
- ไม่มีเป้า coverage

## Boundaries
- Always: รัน `npm test` และ `npm run build` ก่อนบอกว่าเสร็จ; เกมอยู่ใน folder ของตัวเองเท่านั้น; commit 1 ครั้งต่อ task เมื่อผ่านการตรวจแล้ว
- Ask first: เพิ่ม dependency, เปลี่ยนสัญญาของเกม, เปลี่ยนขนาดจอ logical, สร้าง GitHub repo, push, เปิด GitHub Pages
- Never: เขียน engine ซ้อน Phaser, เพิ่ม backend หรือเรียก network ตอนเล่น, แก้ไฟล์ใน `node_modules`

## Success Criteria
1. `npm run dev` แล้วเปิดเบราว์เซอร์ขนาดมือถือ เห็นเมนูแนวตั้งเต็มจอ ไม่มี error ใน console
2. `src/games/` ว่าง: เมนูแสดงข้อความ "ยังไม่มีเกม"
3. สร้าง folder เกมทดลอง 1 folder ตามสัญญา (ลบทิ้งหลังทดสอบ): ชื่อเกมขึ้นในเมนูโดยไม่แก้ไฟล์อื่น, แตะแล้วเข้า scene, กดปุ่มกลับแล้วกลับเมนู
4. Folder ที่ export ผิดรูปแบบไม่ทำให้เมนูพัง
5. `npm test` ผ่าน
6. `npm run build` ผ่าน และ `dist/` มี manifest กับ service worker
7. `npm run preview`: DevTools > Application แสดงว่า installable และโหลดหน้าซ้ำในโหมด offline ได้

8. (หลัง deploy) เปิด URL ของ GitHub Pages บนมือถือ ติดตั้งลงหน้าจอ home ได้ และเปิดในโหมด airplane ได้

## Git และ Deploy
- `git init` ก่อนเขียนโค้ด มี `.gitignore` (`node_modules`, `dist`) commit ทุก task
- Deploy: GitHub Pages ผ่าน GitHub Actions workflow (build แล้ว publish `dist/` เมื่อ push เข้า `main`)
- `base: './'` ใน vite config รองรับ URL แบบ `<user>.github.io/<repo>/`
- Deploy เป็น task สุดท้าย ทำหลังข้อ 1-7 ผ่านบนเครื่อง

## Open Questions
1. GitHub Pages แบบฟรีต้องใช้ repo แบบ public: โค้ดเกมจะมองเห็นได้ทุกคน ยอมรับได้ไหม?
2. ชื่อ repo และใครสร้าง: ให้สร้างผ่าน `gh` CLI จากเครื่องนี้ หรือคุณสร้างเองแล้วส่ง URL มา?
