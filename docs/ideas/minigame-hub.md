# Minigame Hub

## Problem Statement
ทำเว็บ PWA รวม mini-game แนวเกมโฆษณาไว้เล่นเองบนมือถือ โดยเพิ่มเกมใหม่ได้ด้วยการสร้าง folder เดียว

## Recommended Direction
Phaser + Vite + vite-plugin-pwa ไม่เขียน engine เอง ใช้ Phaser Scene เป็นสัญญาของเกม
แต่ละเกมอยู่ใน `src/games/<ชื่อ>/` เมนูค้นหาเกมจาก folder อัตโนมัติ (`import.meta.glob`)
จอแนวตั้ง, input แบบ pointer, เล่น offline ได้หลังติดตั้ง

ผู้ใช้: เจ้าของโปรเจกต์เล่นเองคนเดียว เป้าหมาย: มีเกมเล่นฆ่าเวลา
แนวเกม: arcade (เช่น ตัดขนมปัง) และ puzzle ลาก/แตะ

```
src/
  main.js          สร้าง Phaser.Game, โหลดเกมจาก folder
  menu/            หน้าเลือกเกม
  shared/          ของใช้ร่วม เพิ่มเมื่อซ้ำจริงเท่านั้น
  games/
    <ชื่อเกม>/     index.js + assets ของเกมนั้น
```

## Key Assumptions to Validate
- [ ] Phaser เขียนเกมแตะ/ลากได้เร็วพอ — ทดสอบ: ทำเกมตัดขนมปังให้จบ
- [ ] เพิ่มเกมที่ 2 ได้โดยไม่แก้ไฟล์นอก folder ของมัน — ทดสอบ: ทำ puzzle 1 เกม
- [ ] ติดตั้งลงมือถือและเล่น offline ได้ — ทดสอบ: deploy แล้วเปิด airplane mode

## MVP Scope
In: เมนูเลือกเกม, เกมตัดขนมปัง, puzzle ลาก/แตะ 1 เกม, high score ใน localStorage, PWA
Out: ทุกอย่างในหัวข้อ Not Doing

## Not Doing (and Why)
- Engine เขียนเอง — Phaser ทำแทนแล้ว
- Login, leaderboard, backend — เล่นคนเดียว
- โหมดสุ่มต่อเนื่อง — รอมี 4-5 เกมก่อน
- เกมจาก config JSON — ซับซ้อน เกมออกมาเหมือนกันหมด
- Layout desktop — มือถือเป็นหลัก desktop เล่นได้ในกรอบแนวตั้ง
- Asset สวย, TypeScript, test framework — ไม่ช่วยให้มีเกมเล่นเร็วขึ้น

## Open Questions
- Deploy ที่ไหน (GitHub Pages?) จำเป็นสำหรับติดตั้ง PWA (ต้องใช้ HTTPS)
- Puzzle เกมแรกคือเกมอะไร
- กติกาเกมตัดขนมปัง: ตัดให้เท่ากัน หรือตัดให้ทันเวลา
