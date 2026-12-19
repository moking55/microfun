# Implementation Plan: MicroFun — พื้นฐาน

Spec: [SPEC.md](../SPEC.md) รายการ task: [todo.md](todo.md)

## Overview
สร้างโครง PWA ด้วย Phaser + Vite: เมนูการ์ด 2 คอลัมน์ที่ค้นหาเกมจาก `src/games/` เอง,
ปุ่มกลับเมนู, high score, ติดตั้งและเปิด offline ได้, deploy บน GitHub Pages ไม่มีตัวเกมในรอบนี้

## Architecture Decisions
- **Phaser.Game ตัวเดียว ทุกเกมเป็น Scene** — สลับเกมด้วย `scene.start(id)` ไม่โหลดหน้าใหม่ ไม่ต้องมี router
- **ค้นหาเกมด้วย `import.meta.glob('./games/*/index.js', { eager: true })`** — เพิ่ม folder แล้วเกมขึ้นเมนูเอง eager เพราะเกมเล็ก และ service worker cache ทั้งหมดอยู่แล้ว
- **`registry.js` เป็น pure function** รับ object ของ module คืนรายการเกม — ทดสอบด้วย `node --test` ได้โดยไม่ต้องมี Vite หรือเบราว์เซอร์
- **`highScore.js` รับ storage เป็น parameter (ค่าเริ่มต้น `localStorage`)** — ทดสอบใน Node ได้ด้วย object ธรรมดา
- **Scale: FIT + CENTER_BOTH ที่ 720x1280** — เกมเขียนพิกัดชุดเดียว ใช้ได้ทุกจอ ขนาด 2 เท่าของ 360x640 เพื่อไม่ให้เบลอบนมือถือ
- **PWA: `registerType: 'autoUpdate'`** — deploy ใหม่แล้วมือถือได้เวอร์ชันใหม่เองในการเปิดครั้งถัดไป
- **`base: './'`** — ใช้ได้ทั้ง localhost และ `<user>.github.io/<repo>/`

## ลำดับการพึ่งพา
```
1 โครง (git, Vite, Phaser)
  └─ 2 registry
       └─ 3 เมนู + เข้าเกม + ปุ่มกลับ
            └─ 4 high score
1 ── 5 PWA
1-5 ── 6 deploy
```
ทำเรียงลำดับ ไม่ทำขนาน: โปรเจกต์เล็ก หลาย task แตะ `main.js` และ `MenuScene.js` ร่วมกัน

## Task List
### Phase 1: โครง
- [ ] Task 1: โครงโปรเจกต์ + หน้าจอ Phaser แรก
- [ ] Task 2: Registry ค้นหาเกมจาก folder

### Phase 2: เมนู
- [ ] Task 3: เมนูการ์ด เข้าเกม กลับเมนู
- [ ] Task 4: High score

### Checkpoint A: ใช้งานบนเครื่องได้ (Success Criteria 1-5)

### Phase 3: ติดตั้งได้
- [ ] Task 5: PWA

### Checkpoint B: ทบทวนกับเจ้าของก่อน deploy (Success Criteria 6-7)

- [ ] Task 6: Deploy GitHub Pages (ต้องได้รับอนุญาตก่อน)

### Checkpoint C: เสร็จ (Success Criteria 8)

## Risks and Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Phaser 4 API ต่างจากที่สมมติ (Scene, Scale, input) | สูง | อ่านเอกสาร Phaser 4 ก่อนเขียน Task 1 ซึ่งเป็น task แรกจึงรู้เร็ว ถ้าไม่เข้ากันให้หยุดถาม: ปรับโค้ดตาม API ใหม่ หรือถอยไป Phaser 3 |
| ข้อความไทยและ emoji แสดงผิดบน canvas (สระลอย, emoji ต่างกันตามเครื่อง) | กลาง | ดูผลจริงใน Task 3 ถ้าผิดให้ตั้ง font ของระบบและ padding ของ text |
| Service worker cache ค้างตอน dev ทำให้เห็นโค้ดเก่า | กลาง | ไม่เปิด service worker ใน dev ทดสอบ PWA ผ่าน `npm run preview` เท่านั้น |
| เลื่อนเมนูชนกับการแตะการ์ด | ต่ำ | นับเป็นการแตะเมื่อนิ้วขยับน้อยกว่า 10px |
| GitHub Pages ต้องใช้ repo public | ต่ำ | ถามเจ้าของก่อน Task 6 |

## Open Questions
- Repo public ยอมรับได้ไหม ชื่อ repo และใครเป็นคนสร้าง (ต้องตอบก่อน Task 6)
