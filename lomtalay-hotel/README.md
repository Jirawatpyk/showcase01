# Lomtalay Hideaway — เทมเพลตเว็บโรงแรมบูทีค (Next.js + Motion)

เว็บไซต์โรงแรมแบบ 2 ภาษา (TH/EN) ที่ออกแบบมาเพื่อดึงแขกให้ **จองตรง** กับโรงแรม ไม่ต้องผ่าน OTA ใช้ "ลมทะเล ไฮด์อะเวย์" ซึ่งเป็นโรงแรมสมมติเป็นแบรนด์เดโม

```bash
npm install
npm run dev       # http://localhost:3000/th/
npm run build     # static site → out/
npm run typecheck && npm run lint
```

## โครงสร้าง

```
config/site.ts                ← ไฟล์หลักที่ผู้ซื้อแก้: ข้อมูลโรงแรม ระบบจอง ช่องทางติดต่อ GA4
content/th.ts, en.ts          ← ข้อความทุกส่วน (typed)
content/catalog.ts            ← ห้องพัก แพ็กเกจ รีวิว
app/globals.css               ← design tokens (@theme), ปุ่มมุก, ลิงก์, ฟิลด์, accordion, motion พร้อมค่า contrast
lib/fonts.ts                  ← Trirong (display) + Anuphan (text)
lib/booking.ts                ← adapter ของ booking engine และการตรวจวันที่
lib/search-store.ts           ← วันที่/จำนวนผู้เข้าพักที่ใช้ร่วมกันทุกฟอร์ม
lib/analytics.ts              ← เก็บ event การจองและการติดต่อ (รอความยินยอมตาม PDPA ก่อน)
components/motion-primitives/ ← sliding-number, cursor-label, animated-number, magnetic, border-beam, glow-card, in-view
components/ui/                ← icons, section-heading, copy-button
components/booking/           ← booking-form, booking-dock (แถบลอยบนมือถือ, sheet, คุกกี้), book-button
components/sections/          ← header, hero, perks, rooms, offers, reviews, day-story, experiences, location, faq, contact, footer
hooks/                        ← use-lenis, use-dialog, use-scroll-direction, use-media-query
docs/                         ← design-system, research, ux-plan, CUSTOMIZE (คู่มือผู้ซื้อ), sales-kit
```

## หลักการที่ใช้

- **Static export** ไม่มีเซิร์ฟเวอร์และไม่มีหลังบ้าน จึงปลอดภัยและเร็ว วางบนโฮสต์ static ไหนก็ได้
- **ไม่เก็บข้อมูลส่วนตัว** การจองส่งต่อไปยัง engine ของโรงแรม และการติดต่อผ่าน LINE, WhatsApp หรืออีเมล
- **Accessibility**
  - ใช้คีย์บอร์ดได้ครบ
  - dialog มี focus trap และคืน focus กลับเมื่อปิด
  - ปุ่ม Back ปิดหน้าต่างได้
  - เคารพการตั้งค่า reduced-motion
  - ตัวเลขที่วิ่งยังอ่านได้ด้วย screen reader
- **Performance**
  - ฟอนต์เก็บไว้กับเว็บเอง
  - รูปเป็น WebP ที่ปรับขนาดแล้ว
  - การเปิดตัวของ hero เป็น CSS ล้วน จึงเริ่มทำงานก่อน JavaScript โหลด
  - border beam และแสงมุกของปุ่มเป็น CSS ล้วน
- **Design** ดูหลักการออกแบบ token และรายการ micro-interaction ทั้งหมดที่ [docs/design-system.md](docs/design-system.md)
  - Lenis โหลดแบบ lazy และใช้เฉพาะเดสก์ท็อป
- **License สะอาด** คอมโพเนนต์เขียนเองทั้งหมด (ได้แรงบันดาลใจจาก Motion Primitives และ Magic UI) ส่วนรูปเดโมมาจาก Unsplash และไม่รวมอยู่ในแพ็กเกจที่ขาย

## เครดิตรูปเดโม

รูปทั้งหมดใน `public/images/` มาจาก [Unsplash](https://unsplash.com/license) (Unsplash License) ใช้สำหรับเดโมเท่านั้น รูปที่ใช้มาจาก ID ต่อไปนี้:

| ไฟล์ | Unsplash ID |
|---|---|
| hero | photo-1664542777435-be75eb20ecd5 |
| beach-cliffs | photo-1761465063686-dd20fa11993e |
| longtail | photo-1761465063742-aac680af138e |
| aerial | photo-1674020548709-a1486167348a |
| room-seaview | photo-1793963050214-4e7a9468c709 |
| room-garden | photo-1611892440504-42a792e24d32 |
| room-cliff | photo-1776500587875-8a0653e9c10e |
| room-pool | photo-1791535767615-2fb43a41e8a8 |
| terrace | photo-1609602126247-4ab7188b4aa1 |
| armchair | photo-1776500588044-e42853f74ae4 |
| palms-sunset | photo-1627294169003-44cbb1ec46f1 |
| dinner | photo-1680956987334-f068594ad200 |
| spa | photo-1544161515-4ab6ce6db874 |
| yoga | photo-1646941785701-892dc6652a3a |
| sunset-bar | photo-1542995096-1cd03abc8ac3 |
