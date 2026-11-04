[EN](README.md) | [TH](README.th.md)

<h1 align="center">JSON Formatter</h1>

<p align="center">
  ส่วนขยาย Chrome ที่ทำให้ JSON อ่านง่าย — ทำงานในเครื่องทั้งหมด
</p>

<p align="center">
  <a href="#ภาพรวม">ภาพรวม</a> ·
  <a href="#ฟีเจอร์">ฟีเจอร์</a> ·
  <a href="#เทคโนโลยีที่ใช้">เทคโนโลยี</a> ·
  <a href="#โครงสร้างโปรเจกต์">โครงสร้าง</a> ·
  <a href="#เริ่มต้นใช้งาน">เริ่มต้นใช้งาน</a> ·
  <a href="#ตัวแปรสภาพแวดล้อม">ตัวแปรสภาพแวดล้อม</a> ·
  <a href="#วิธีใช้งาน">วิธีใช้งาน</a> ·
  <a href="#หมายเหตุ">หมายเหตุ</a>
</p>

---

## ภาพรวม

JSON Formatter คือส่วนขยาย Chrome แบบ Manifest V3 ที่มีสองส่วนติดต่อซึ่งใช้ตัวจัดรูปแบบและตัวดูร่วมกันในเครื่อง:

1. **จัดรูปแบบหน้าอัตโนมัติ** — เมื่อเปิด URL ที่เป็น `application/json` (หรือ `+json`) ระบบจะแทนที่ข้อความดิบด้วยมุมมอง Tree, Formatted และ Raw ถ้า JSON ผิดรูปแบบ หน้าจะไม่ถูกแก้ไข และจะมีป้ายเล็ก ๆ ให้เปิดตัวดูข้อผิดพลาด
2. **เครื่องมือในป๊อปอัป** — วาง JSON, ลากหรือเลือกไฟล์ `.json`, ตรวจสอบ, ซ่อม, ค้นหา, จัดรูปแบบ, คัดลอก และดาวน์โหลด ใช้งานได้แบบออฟไลน์

ทุกอย่างทำงานในเบราว์เซอร์ ส่วนขยายไม่ส่งคำขอเครือข่าย ไม่เก็บ analytics และไม่เก็บเอกสาร ข้อความของเอกสารอยู่ในหน่วยความจำเท่านั้น

## ฟีเจอร์

- **พาร์เซอร์ RFC 8259 แบบเข้มงวด** — บอกบรรทัด/คอลัมน์ที่ผิดแบบ 1-based พร้อมข้อความต้นฉบับบางส่วน
- **ค่าข้อมูลไม่สูญหาย** — คีย์ซ้ำถูกเก็บไว้และรายงานพร้อม path และบรรทัด; ตัวเลขแสดงจาก lexeme เดิม ค่าที่เกิน `2^53` จึงไม่ถูกปัด
- **มุมมอง Tree** — ความหมายแบบ ARIA, นำทางด้วยคีย์บอร์ด, จำนวนรายการ, สีตามชนิดข้อมูล, Expand/Collapse all และคัดลอก JSON หรือ JSON path ของแต่ละโหนด
- **ค้นหาแบบ VSCode** — ค้นคีย์และค่าสเกลาร์, ไปก่อนหน้า/ถัดไป, ไฮไลต์ผลที่ตรง, ตัวพิมพ์เล็กใหญ่, ทั้งคำ, regular expression, ขยายโหนดบรรพบุรุษอัตโนมัติ และจำกัดจำนวนผลลัพธ์พร้อมจำนวนที่ตรงทั้งหมด
- **การจัดรูปแบบ** — ย่อหน้า 2 ช่อง, 4 ช่อง หรือ tab; minify; เรียงคีย์แบบ stable แบบเรียกซ้ำ
- **การซ่อม** — คอมเมนต์, สตริงใน single quote, คีย์ที่ไม่มี quote และ trailing comma พร้อมรายงานสิ่งที่แก้
- **สถิติ** — ไบต์, คีย์, object, array, ความลึกสูงสุด และจำนวนค่าตามชนิด
- **ไฟล์และคลิปบอร์ด** — นำเข้า `.json` ด้วยการเลือกไฟล์หรือลากมาวาง, คัดลอกพร้อมกลไกสำรอง และดาวน์โหลดโดยใช้ชื่อไฟล์จากต้นทาง
- **ธีมและค่าตั้ง** — ธีมสว่าง มืด และตามระบบ; ค่า indent, sort และ auto-format ถูกเก็บใน `chrome.storage.sync` พร้อม fallback ในเครื่อง
- **ตัวควบคุมหน้า** — **Restore page** ลบ overlay และเหลือป้าย **Open JSON Formatter** ไว้; สวิตช์ auto-format ปิดการแทนที่หน้าทั้งหมดได้
- **การป้องกันเอกสารขนาดใหญ่** — เอกสารเกิน 25 MB จะถูกปฏิเสธแทนที่จะทำให้แท็บค้าง

## เทคโนโลยีที่ใช้

| ส่วน             | ตัวเลือก                                                                               |
| ---------------- | -------------------------------------------------------------------------------------- |
| แพลตฟอร์ม        | Chrome Manifest V3 (Chrome ขั้นต่ำ 110)                                                |
| UI               | [Preact 11](https://preactjs.com)                                                      |
| การ build        | [Vite 8](https://vitejs.dev) — popup แบบ HTML entry และ content script แบบ IIFE        |
| ภาษา             | TypeScript 7 (strict, `noEmit`)                                                        |
| การพาร์ส         | พาร์เซอร์ JSON แบบ recursive-descent ที่เขียนเอง (ไม่ใช้ `JSON.parse` กับ Document)    |
| การทดสอบ         | [Vitest 5](https://vitest.dev) + jsdom · e2e ด้วย [Playwright](https://playwright.dev) |
| ฟอนต์            | Geist และ Geist Mono ที่รวมมาในแพ็กเกจ                                                 |
| ตัวจัดการแพ็กเกจ | npm (`package-lock.json`)                                                              |

## โครงสร้างโปรเจกต์

```
src/
  core/                 parser, formatter, stats, paths, search, repair, page detection
  ui/                   ตัวดู Preact ที่ใช้ร่วมกัน (App, TreeView, CodeView, SearchBar, ErrorPanel, StatsFooter)
  popup/                จุดเริ่มต้นป๊อปอัปบน toolbar (index.html + main.tsx)
  content/              จุดเริ่มต้น content script; เมานต์ตัวดูใน shadow root
  shared/               อะแดปเตอร์ settings, theme, clipboard, download
  test/                 การตั้งค่า Vitest
public/                 ไฟล์ static ที่ Vite คัดลอกไปยัง dist/
scripts/
  make-icons.mjs        สร้างไอคอน PNG ใหม่
  verify-build.mjs      ตรวจ manifest, bundle และการเรียกข้อมูลระยะไกล
  e2e.mjs               การตรวจด้วย Playwright กับ dist/
  perf.mjs              วัดเวลากับเอกสารขนาดใหญ่
docs/
  adr/                  ADR 0001–0003
  agents/               ธรรมเนียม issue-tracker, triage และ domain
  privacy.md            นโยบายความเป็นส่วนตัว
  store/listing.md      ข้อความสำหรับ Chrome Web Store
.scratch/               issue tracker แบบ markdown ในเครื่อง
dist/                   ส่วนขยายที่โหลดได้ (สร้างโดย npm run build)
```

## เริ่มต้นใช้งาน

ความต้องการ: **Node.js >=22.23.4** (`.nvmrc` กำหนด 24.22.1) และ npm

```bash
npm install
npm run build
```

จากนั้นโหลดส่วนขยายที่ build แล้ว:

1. เปิด `chrome://extensions`
2. เปิด **Developer mode**
3. เลือก **Load unpacked** แล้วชี้ไปที่โฟลเดอร์ `dist/` ของโปรเจกต์นี้
4. เปิด URL ของ JSON หรือคลิกไอคอน JSON Formatter บน toolbar

`npm run build` จะรัน typecheck, build popup และ content script แล้วตรวจสอบ `dist/` ไม่มีโหมด watch ต้องรัน build ใหม่หลังแก้ไข

### คำสั่งสคริปต์

| คำสั่ง                  | คำอธิบาย                                                   |
| ----------------------- | ---------------------------------------------------------- |
| `npm run build`         | Typecheck + build popup + build content script + ตรวจสอบ   |
| `npm run build:popup`   | build เฉพาะ popup ด้วย Vite                                |
| `npm run build:content` | build เฉพาะ content script เป็น IIFE                       |
| `npm run typecheck`     | `tsc --noEmit`                                             |
| `npm test`              | ยูนิตและคอมโพเนนต์เทสต์ด้วย Vitest                         |
| `npm run test:watch`    | Vitest ในโหมด watch                                        |
| `npm run verify`        | ตรวจ manifest, bundle และการเรียกข้อมูลระยะไกลของ build    |
| `npm run icons`         | สร้าง `public/icons/*.png` ใหม่จาก `public/icons/icon.svg` |
| `npm run e2e`           | ทดสอบด้วย Playwright กับ `dist/` ใน Chromium               |
| `npm run perf`          | วัดเวลาพาร์ส ค้นหา และแสดงผลเอกสารขนาดใหญ่                 |

`npm run e2e` ต้องมี `dist/` ใหม่จาก `npm run build` ถ้ายังไม่ได้ติดตั้งเบราว์เซอร์ของ Playwright ให้รัน `npx playwright install chromium` หนึ่งครั้ง

## ตัวแปรสภาพแวดล้อม

ไม่มี ส่วนขยายไม่อ่านตัวแปรสภาพแวดล้อมหรือไฟล์ `.env` ใด ๆ

## วิธีใช้งาน

1. **เปิดหน้า JSON** — ข้อความตอบกลับที่มี JSON media type จะถูกแทนที่ด้วยตัวดูอัตโนมัติ และเอกสาร JSON ที่อยู่ใน `<pre>` เดียวก็ถูกตรวจจับเช่นกัน
2. **ตรวจดู** — สลับระหว่าง Tree, Formatted และ Raw, ขยายโหนด และใช้คีย์บอร์ดเดินใน tree
3. **ค้นหาและจัดรูปแบบ** — ค้นคีย์และค่า เปลี่ยนการย่อหน้า เรียงคีย์ หรือ minify
4. **ซ่อม JSON ที่ผิด** — วาง JSON ใกล้เคียง ตรวจรายการแก้ไข แล้วนำไปใช้
5. **คัดลอกหรือดาวน์โหลด** — คัดลอกมุมมองปัจจุบัน, JSON ของโหนด หรือ JSON path; ดาวน์โหลดเอกสารที่จัดรูปแบบแล้ว
6. **คืนค่าหรือเปิดใหม่** — ใช้ **Restore page** เพื่อลบ overlay; ป้ายที่เหลืออยู่เปิดตัวดูใหม่ได้
7. **ใช้ป๊อปอัปแบบออฟไลน์** — วางหรือลากไฟล์โดยไม่ต้องต่อเครือข่าย

## หมายเหตุ

- **สิทธิ์** — `storage` ใช้จำค่าตั้งสี่รายการ; content script ตรงกับ `http://*/*` และ `https://*/*` ทำงานเฉพาะเฟรมบนสุดที่ `document_end` และจะไม่ทำอะไรบนหน้าปกติ
- **ความเป็นส่วนตัว** — ไม่มี host permission นอกเหนือจาก content-script ที่ประกาศไว้ ไม่มี background service worker ไม่มีโค้ดระยะไกล ฟอนต์ระยะไกล หรือการเรียกเครือข่ายตอนรัน ดู [docs/privacy.md](docs/privacy.md)
- **ขีดจำกัด** — เอกสารสูงสุด 25 MB, ซ้อนกันได้ 500 ระดับ, Expand all จำกัดที่ 50,000 โหนด; เอกสารเกิน 5 MB หรือ 20,000 โหนดจะเริ่มแบบย่อทั้งหมด
- **Chrome เท่านั้น** — ไม่มี `.crx` ที่เซ็นแล้วและไม่มีเป้าหมาย Firefox
- **การทดสอบ** — Vitest ครอบคลุม parser, formatter, stats, paths, repair, search, page detection, settings, clipboard fallback และตัวดู; `scripts/e2e.mjs` ขับส่วนขยายที่ build แล้วใน Chromium
- **ความพร้อมสำหรับ store** — [ข้อความ listing](docs/store/listing.md), [นโยบายความเป็นส่วนตัว](docs/privacy.md) และบันทึก QA ใน `.scratch/json-formatter-extension/issues/` การส่งขึ้น Chrome Web Store ยังต้องมี URL นโยบายความเป็นส่วนตัวสาธารณะ, URL สนับสนุน, ภาพหน้าจอ และการตรวจทานแบบ signed ใน Chrome แบรนด์จริง
- **สัญญาอนุญาต** — MIT (ดู [LICENSE](LICENSE))
