# Tasks: MicroFun — พื้นฐาน

แผน: [plan.md](plan.md) Spec: [SPEC.md](../SPEC.md)
ทุก task จบด้วย commit 1 ครั้งหลังผ่านการตรวจ

## Task 1: โครงโปรเจกต์ + หน้าจอ Phaser แรก
**Description:** อ่านเอกสาร Phaser 4 (Scene, Scale, input) ก่อน แล้ว `git init` (branch `main`), ติดตั้ง phaser กับ vite, สร้างหน้าเดียวที่แสดง MenuScene เปล่ามีหัวข้อ "MicroFun" ในจอ 720x1280 แบบ FIT

**Acceptance criteria:**
- [ ] `npm run dev` เปิดแล้วเห็น "MicroFun" จัดกลาง ขยายพอดีจอมือถือแนวตั้ง
- [ ] ไม่มี error ใน console
- [ ] `node_modules` และ `dist` ไม่ถูก commit

**Verification:**
- [ ] Build: `npm run build`
- [ ] Manual: เปิดในเบราว์เซอร์ขนาดมือถือ ดูหน้าจอและ console

**Dependencies:** None
**Files:** `.gitignore`, `package.json`, `index.html`, `vite.config.js`, `src/main.js`, `src/menu/MenuScene.js`
**Scope:** M

## Task 2: Registry ค้นหาเกมจาก folder
**Description:** `registry.js` แปลงผล `import.meta.glob` เป็นรายการ `{ id, title, emoji, scene }` เรียงตาม id ข้าม folder ที่ export ผิดรูปแบบพร้อม `console.warn` `main.js` ลงทะเบียน scene ของทุกเกม

**Acceptance criteria:**
- [ ] id มาจากชื่อ folder, ไม่มี `emoji` ได้ 🎮
- [ ] Module ที่ไม่มี `title` หรือ `scene` ถูกข้าม ไม่ throw
- [ ] `src/games/` ว่างได้รายการว่าง แอปยังเปิดได้

**Verification:**
- [ ] Tests: `npm test`
- [ ] Build: `npm run build`

**Dependencies:** Task 1
**Files:** `src/registry.js`, `src/registry.test.js`, `src/main.js`, `package.json` (script test)
**Scope:** S

## Task 3: เมนูการ์ด เข้าเกม กลับเมนู
**Description:** MenuScene แสดงการ์ด 2 คอลัมน์จาก registry (emoji, ชื่อ) เลื่อนขึ้นลงได้ แตะแล้วเข้า scene ของเกม `addBackButton(scene)` พากลับเมนู ไม่มีเกมแสดง "ยังไม่มีเกม"

**Acceptance criteria:**
- [ ] ไม่มีเกม: เห็นข้อความ "ยังไม่มีเกม"
- [ ] สร้าง folder เกมทดลอง: การ์ดขึ้นโดยไม่แก้ไฟล์อื่น แตะแล้วเข้าเกม กดปุ่มกลับแล้วกลับเมนู
- [ ] การลากเพื่อเลื่อนไม่ถูกนับเป็นการแตะการ์ด; ข้อความไทยและ emoji แสดงถูกต้อง

**Verification:**
- [ ] Manual: ทดสอบด้วย folder เกมทดลอง 1 เกม, 7 เกม (ต้องเลื่อน), และ 1 folder ที่ export ผิด แล้วลบ folder ทดลองทิ้งก่อน commit
- [ ] Tests + build: `npm test`, `npm run build`

**Dependencies:** Task 2
**Files:** `src/menu/MenuScene.js`, `src/shared/backButton.js`
**Scope:** S

## Task 4: High score
**Description:** `highScore.js` มี `getHighScore(id)` และ `submitScore(id, score)` (เก็บเฉพาะเมื่อสูงกว่าเดิม คืน true ถ้าเป็นสถิติใหม่) การ์ดในเมนูแสดง ★ คะแนน เมื่อเคยเล่นแล้ว

**Acceptance criteria:**
- [ ] คะแนนต่ำกว่าเดิมไม่ทับของเดิม
- [ ] ค่าใน storage ที่เสียหายหรือไม่ใช่ตัวเลขถือเป็นยังไม่มีคะแนน ไม่ throw
- [ ] กลับมาที่เมนูแล้วการ์ดแสดงคะแนนล่าสุด

**Verification:**
- [ ] Tests: `npm test`
- [ ] Manual: เกมทดลองเรียก `submitScore` แล้วกลับเมนู ดูการ์ด โหลดหน้าใหม่คะแนนยังอยู่

**Dependencies:** Task 3
**Files:** `src/shared/highScore.js`, `src/shared/highScore.test.js`, `src/menu/MenuScene.js`
**Scope:** S

## Checkpoint A: ใช้งานบนเครื่องได้
- [ ] Success Criteria 1-5 ใน SPEC ผ่าน
- [ ] `npm test` และ `npm run build` ผ่าน
- [ ] `src/games/` ว่าง ไม่มี folder ทดลองค้าง

## Task 5: PWA
**Description:** เพิ่ม vite-plugin-pwa: manifest (ชื่อ MicroFun, standalone, portrait, สี theme), icon 192 และ 512, service worker แบบ autoUpdate ที่ cache ไฟล์ build ทั้งหมด ปิดใน dev

**Acceptance criteria:**
- [ ] `dist/` มี manifest และ service worker
- [ ] DevTools > Application แสดงว่า installable ไม่มี warning ของ manifest
- [ ] เปิดผ่าน `npm run preview` แล้วตั้ง offline โหลดหน้าซ้ำได้

**Verification:**
- [ ] Build: `npm run build`
- [ ] Manual: `npm run preview` ตรวจ Application panel และโหมด offline

**Dependencies:** Task 1 (ทำหลัง Task 4 ตามลำดับ)
**Files:** `vite.config.js`, `package.json`, `index.html`, `public/icon-192.png`, `public/icon-512.png`
**Scope:** S

## Checkpoint B: ทบทวนก่อน deploy
- [ ] Success Criteria 6-7 ผ่าน
- [ ] เจ้าของดูผลบนเครื่องแล้วอนุมัติ
- [ ] ได้คำตอบ: repo public ได้ไหม, ชื่อ repo, ใครสร้าง

## Task 6: Deploy GitHub Pages
**Description:** เพิ่ม GitHub Actions workflow ที่ build แล้ว publish `dist/` เมื่อ push เข้า `main` จากนั้นสร้าง repo, push, เปิด Pages — สามขั้นหลังต้องได้รับอนุญาตจากเจ้าของก่อนทำ

**Acceptance criteria:**
- [ ] Workflow รันผ่าน เปิด URL ของ Pages แล้วเห็นเมนู
- [ ] ติดตั้งลงหน้าจอ home ของมือถือได้
- [ ] เปิดแอปในโหมด airplane ได้

**Verification:**
- [ ] ดูสถานะ workflow run
- [ ] Manual (เจ้าของทำบนมือถือ): ติดตั้ง แล้วเปิดในโหมด airplane

**Dependencies:** Task 1-5, Checkpoint B
**Files:** `.github/workflows/deploy.yml`
**Scope:** XS

## Checkpoint C: เสร็จ
- [ ] Success Criteria 1-8 ผ่านทั้งหมด
- [ ] SPEC.md ตรงกับของจริง (แก้ถ้ามีการตัดสินใจเปลี่ยนระหว่างทาง)
