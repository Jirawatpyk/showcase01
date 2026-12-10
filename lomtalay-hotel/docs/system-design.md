# System Design: จากเทมเพลตเดียว สู่เว็บโรงแรมหลายแห่ง

> **สถานะ:** ร่างข้อเสนอ ยังไม่ได้ลงมือทำ · **ร่างเมื่อ:** 2026-12-10
> **ขอบเขต:** สถาปัตยกรรมที่ทำให้ "Lomtalay Hideaway" ขายเป็นงานจริงได้หลายโรงแรม ตามแพ็กเกจใน [sales-kit.md](sales-kit.md) (Starter, Pro, Care รายเดือน และ Template only)

---

## 1. Requirements

### 1.1 สภาพตอนนี้ (ตรวจจากโค้ด)

| ด้าน | ตอนนี้ |
|---|---|
| Runtime | Next.js 16 แบบ static export (`output: "export"`) ไม่มีเซิร์ฟเวอร์ ไม่มีฐานข้อมูล |
| เนื้อหา | ไฟล์ TypeScript: `config/site.ts`, `content/th.ts`, `en.ts`, `catalog.ts` และชนิดข้อมูลใน `content/types.ts` |
| ธีม | token ใน `app/globals.css` (`@theme`, `--pearl-stops`) |
| การจอง | ส่ง deep link ไป booking engine ของโรงแรม ผ่าน adapter ใน `lib/booking.ts` (`template`, `cloudbeds`, `contact`) |
| Analytics | event ลง `dataLayer` แล้วค่อยส่ง GA4 หลังผู้ใช้ยินยอม (PDPA) |
| รูป | 16 ไฟล์ รวม 3.3 MB ปิด `next/image` ไว้ มีภาพขนาดมือถือแยกเฉพาะ hero |
| คุณภาพ | ไม่มี CI ไม่มีเทสต์อัตโนมัติ ที่ผ่านมาตรวจด้วยมือผ่าน Playwright |
| SEO | มี meta, canonical และ hreflang แต่ยังไม่มี JSON-LD, sitemap หรือ robots.txt |
| Deploy | ยังไม่มีเดโมออนไลน์ |

### 1.2 Functional

1. **หนึ่งโค้ดเบส หลายโรงแรม:** แต่ละโรงแรมมีแบรนด์ ข้อความ ห้อง แพ็กเกจ รูป ภาษา (2–3 ภาษา) และ booking engine ของตัวเอง
2. **แก้เนื้อหาตามแพ็ก Care:** แก้ราคา โปร รูป แบนเนอร์ได้ภายใน 15 นาทีต่อครั้ง และขยายให้เจ้าของแก้เองได้ในอนาคต
3. **ส่งต่อการจอง:** ใช้ deep link เหมือนเดิม ไม่ทำระบบจองเอง
4. **SEO ระดับโรงแรม:** JSON-LD (`Hotel`, `HotelRoom`, `Offer`), sitemap สองภาษา และ robots.txt
5. **รายงานจองตรงรายเดือน:** ใช้ event ที่มีอยู่แล้ว (`booking_search`, `contact_click`, `room_view`, `offer_click`)
6. **เดโมสาธารณะ:** ใช้สำหรับขาย เปิด `noindex` ไว้

### 1.3 Non-functional

| ด้าน | เป้า |
|---|---|
| ต้นทุนต่อโรงแรม | ค่าโฮสต์ประมาณ ฿0 (ใช้ free tier ของ static CDN) เพราะแพ็ก Care มีราคาแค่ ฿1,900–3,500/เดือน |
| ความเร็ว | LCP ไม่เกิน 2.5s บน 4G, CLS ไม่เกิน 0.05, ภาพต่อหน้าไม่เกิน 1 MB บนมือถือ |
| ความพร้อมใช้งาน | ขึ้นอยู่กับ CDN อย่างเดียว เพราะไม่มีเซิร์ฟเวอร์ให้ล่ม |
| ความปลอดภัย | ไม่มี secret ในฝั่ง client, มี CSP และ security headers, ทำตาม PDPA เรื่อง consent |
| การดูแล | แก้บั๊กหรือเพิ่มฟีเจอร์ที่เทมเพลตครั้งเดียว แล้วทุกโรงแรมได้ด้วย โดยไม่ต้องไล่ merge ทีละ repo |
| การเข้าถึง | WCAG 2.2 AA และรองรับโหมดลดการเคลื่อนไหวเหมือนตอนนี้ |

### 1.4 Constraints และสมมติฐาน

- **ทีม:** นักพัฒนา 1 คน (คุณ) และ AI ช่วย จึงต้องการการดูแลน้อยที่สุด
- **ปริมาณ:** 1–30 โรงแรมใน 12 เดือนแรก
- **Traffic:** ราว 3,000–15,000 visit ต่อเดือนต่อโรงแรม
- **การจองจริง:** เกิดบนเว็บ booking engine ไม่ใช่บนเว็บเรา

---

## 2. ทางเลือกหลัก: เว็บหลายโรงแรมจากโค้ดเดียว

| ทางเลือก | วิธี | ข้อดี | ข้อเสีย |
|---|---|---|---|
| **A. Fork ต่อโรงแรม** | copy repo ให้แต่ละลูกค้า | เริ่มง่ายที่สุด แต่ละที่แยกขาดกัน | แก้บั๊กหนึ่งครั้งต้อง merge N repo โค้ดค่อย ๆ ต่างกันไป ไม่ scale เกิน 3–5 โรงแรม |
| **B. Template + Content Pack** ✅ | repo เดียว มีโฟลเดอร์ `hotels/<slug>/` เก็บเนื้อหา ธีม และรูปของแต่ละโรงแรม ตอน build เลือกด้วย env `HOTEL=<slug>` แล้ว deploy แยกต่อโรงแรม | แก้ที่เดียว ทุกโรงแรมได้ ยังเป็น static ราคาโฮสต์ ฿0 CI ตรวจได้ทุกโรงแรม | ต้องแยกเนื้อหาออกจากโค้ดให้สะอาด การปรับเลย์เอาต์เฉพาะโรงแรมทำได้จำกัด (ดู §6) |
| **C. Multi-tenant SaaS** | เซิร์ฟเวอร์เดียว ใช้โดเมนแยกโรงแรม ข้อมูลอยู่ใน DB และมีแอดมิน | เจ้าของแก้เองได้เต็มที่ รองรับ self-serve | ต้องมีเซิร์ฟเวอร์ DB auth และ uptime 24/7 เกินกำลังทีมคนเดียว และค่าโฮสต์กินกำไรจากแพ็ก Care |

**เลือก B** เพราะตรงกับ constraint ทุกข้อ และย้ายไป C ได้ภายหลัง ถ้าเก็บเนื้อหาตาม schema เดียวกัน (§3.2)

---

## 3. High-level design

### 3.1 ส่วนประกอบและการไหลของข้อมูล

```
                 ┌──────────────────────── GitHub repo (หนึ่งเดียว) ────────────────────────┐
                 │                                                                         │
                 │  app/ components/ hooks/ lib/      ← เทมเพลต (โค้ดร่วม)                  │
                 │  hotels/                                                                │
                 │    lomtalay/  site.ts theme.css content/{th,en}.ts catalog.ts images/   │
                 │    <client-a>/ …                 ← Content Pack ต่อโรงแรม                │
                 │  schema/hotel-pack.ts            ← ชนิดข้อมูล + validation กลาง           │
                 └───────────────┬─────────────────────────────────────────────────────────┘
                                 │ push / PR
                                 ▼
                 ┌──────────── GitHub Actions ────────────┐
                 │ 1 typecheck + lint                     │
                 │ 2 validate ทุก pack (schema)           │
                 │ 3 build matrix: HOTEL=<slug>           │
                 │ 4 Playwright smoke กับ out/ ของแต่ละ pack│
                 │ 5 Lighthouse budget (LCP/CLS/น้ำหนัก)  │
                 └───────────────┬────────────────────────┘
                                 │ ผ่าน → deploy (preview ต่อ PR, production เมื่อ merge)
                 ┌───────────────┴───────────────┬───────────────────────────┐
                 ▼                               ▼                           ▼
       Static CDN project: demo         Static CDN: client-a        Static CDN: client-b
       lomtalay (noindex)               www.client-a.com            www.client-b.com
                 │
   ผู้เข้าชม ───►  HTML/CSS/JS + รูป (AVIF/WebP srcset)
                 │
                 ├── กด "ดูห้องว่าง" ──► deep link ──► Booking engine ของโรงแรม (Cloudbeds ฯลฯ)
                 ├── กด LINE/WhatsApp ──► แชตกับโรงแรม
                 └── ยินยอม cookie ──► GA4 (ต่อโรงแรม) ──► Looker Studio รายงานเดือน (แพ็ก Care)
```

### 3.2 Data model: Content Pack

ต่อยอดจาก `content/types.ts` เดิม ไม่ต้องคิดใหม่:

```ts
// schema/hotel-pack.ts — สัญญาระหว่าง "เทมเพลต" กับ "เนื้อหาโรงแรม"
interface HotelPack {
  site: SiteConfig;              // = config/site.ts ปัจจุบัน (ชื่อ ที่อยู่ ติดต่อ booking analytics demo)
  locales: Locale[];             // ["th","en"] หรือ +["zh"] สำหรับแพ็ก Pro
  dictionaries: Record<Locale, Dictionary>;  // = content/th.ts, en.ts
  rooms: Room[];                 // = catalog.rooms (images: string[] ≥ 1)
  offers: Offer[];
  experiences: Experience[];
  theme: { stops: string; colors?: Partial<Palette>; fonts?: FontChoice }; // → @theme / --pearl-stops
  sections?: SectionId[];        // ลำดับและการเปิด/ปิด section (§6)
}
```

- **Validation ตอน build:** ทุก pack ต้องผ่าน schema เช่น รูปที่อ้างถึงต้องมีไฟล์จริง, ทุกภาษามีครบทุก key, URL ของ booking engine ต้องมี placeholder ที่จำเป็น และ `demo: false` ต้องคู่กับ `url` จริง
- **ย้ายไป DB ได้:** schema นี้เป็นรูปแบบเดียวกับที่ CMS หรือ SaaS ในอนาคตจะเก็บ จึงย้ายได้โดยไม่ต้องเขียนหน้าเว็บใหม่

### 3.3 การเลือกโรงแรมตอน build

- `next.config.ts` อ่าน `process.env.HOTEL` แล้วชี้ alias `@hotel` ไปที่ `hotels/<slug>` ผ่าน `turbopack.resolveAlias` (มีใน Next 16 ตรวจจาก `node_modules/next/dist/docs` แล้ว)
- โค้ดเทมเพลต import จาก `@hotel/…` เท่านั้น ห้าม import pack ของโรงแรมใดโดยตรง และใช้ lint rule ช่วยบังคับ
- `tsconfig` ชี้ `@hotel/*` ไปที่ pack เดโม (`lomtalay`) เพื่อให้ editor มี type ส่วน CI ตรวจ type ของทุก pack กับ schema กลาง

---

## 4. Deep dive

### 4.1 Pipeline รูปภาพ

**ปัญหา:** ปิด `next/image` ไว้เพราะเป็น static export รูปจึงส่งไปขนาดเดียว
**ทางแก้:** script ตอน build ใช้ `sharp` แปลง `hotels/<slug>/images/*` เป็น AVIF และ WebP ขนาด 480, 960, 1600 และ 2400 แล้วสร้าง manifest
- component `<Photo>` อ่าน manifest แล้วสร้าง `<picture>` + `srcset` + `sizes` ให้อัตโนมัติ
- `ParallaxImage` และ hero ใช้ `<Photo>` ภายใน
- **Cache:** เก็บผลแปลงตาม hash ของไฟล์ต้นฉบับ (`.cache/images`) CI จึงไม่ต้องแปลงซ้ำ

### 4.2 SEO ต่อโรงแรม (สร้างจาก pack ทั้งหมด)

| ไฟล์หรือส่วน | สร้างจาก |
|---|---|
| JSON-LD `Hotel` | `site` (ชื่อ ที่อยู่ geo เวลาเช็กอิน/เช็กเอาต์ ติดต่อ) + `amenityFeature` |
| JSON-LD `HotelRoom` + `Offer` | `rooms` (ขนาด จำนวนคน ราคาเริ่มต้น) บนหน้าห้อง |
| `sitemap.xml` | ทุก locale × ทุกหน้า + `xhtml:link` hreflang |
| `robots.txt` | `demo: true` → `Disallow: /` ไม่อย่างนั้นอนุญาตทั้งหมด + ลิงก์ sitemap |

**ข้อจำกัด:** ไม่ใส่ `AggregateRating` จากรีวิวบนเว็บตัวเอง เพราะ Google ไม่แสดงดาวให้รีวิวที่ธุรกิจโพสต์เกี่ยวกับตัวเอง และอาจถูกมองว่าเป็น spam

### 4.3 การจอง

- **คงหลัก "ไม่ทำระบบจองเอง":** เว็บเป็น static ต่อไป ความเสี่ยงต่ำ และเจ้าของไม่ต้องย้ายระบบ
- **Adapter ใหม่:** เพิ่มใน `lib/booking.ts` ตามที่มีลูกค้าใช้จริง แต่ละตัวต้องมี **contract test** ที่ยืนยันว่า query ตัวอย่างสร้าง URL ได้ตรงตามเอกสารของ engine นั้น
- **การวัดผล:** การจองสำเร็จเกิดบนโดเมนของ engine เว็บเราจึงเห็นแค่ "การค้นหา" ถ้าต้องการวัด conversion จริง ต้องตั้ง cross-domain tracking ใน GA4 ซึ่งทำได้เฉพาะ engine ที่ให้ใส่ GA4 ID ได้ ให้ระบุไว้ในแพ็ก Pro

### 4.4 การแก้เนื้อหา (แพ็ก Care)

| ระยะ | วิธี | เวลาต่อการแก้ |
|---|---|---|
| **ตอนนี้** | คุณแก้ไฟล์ใน pack แล้วเปิด PR → CI → preview URL ส่งให้ลูกค้าดู → merge แล้ว deploy | 10–15 นาที |
| **เมื่อมี 3–5 โรงแรม** | ย้ายข้อความ ราคา โปร และรูปจาก `.ts` ไปเป็นไฟล์ JSON หรือ Markdown ใน pack แล้วใช้ **git-based CMS** (ตัวเลือก: Decap, Keystatic, TinaCMS) ให้เจ้าของแก้ผ่านหน้าเว็บ ระบบจะสร้าง commit หรือ PR ให้เอง | เจ้าของแก้เอง คุณแค่กด merge |

**ข้อเสนอ CMS (2026-12-10): Sveltia CMS**
- เป็น git-based รุ่นใหม่ที่ใช้แทน Decap ได้ หน้า admin เป็นไฟล์ static จึงเข้ากับ static export
- ใส่ข้อความ TH/EN ในไฟล์เดียวได้ และใช้ Cloudflare Worker เล็ก ๆ ทำ GitHub OAuth (เข้ากับ host ที่เลือกไว้)
- ข้อเสีย: เจ้าของโรงแรมต้องมีบัญชี GitHub
- ทางเลือก: Keystatic + Keystatic Cloud (ฟรีไม่เกิน 3 ผู้ใช้ ผู้แก้ไม่ต้องมีบัญชี GitHub) แต่ต้องตรวจก่อนว่าใช้กับ static export ได้ไหม
- ไม่เลือก TinaCMS เพราะไม่รองรับหลายภาษาในตัว และต้องพึ่ง SaaS แบบเสียเงิน

git-based CMS ยังคงไม่มี DB และค่าโฮสต์ ฿0 และทุกการแก้ผ่าน CI ก่อนขึ้นจริง จึงใช้ได้กับ static export

### 4.5 Security

| จุด | มาตรการ |
|---|---|
| Headers | ตั้งที่ host (`_headers` หรือ config ของ CDN) ได้แก่ `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` |
| Inline script | มี 2 จุด: สคริปต์ `pagereveal` และ JSON-LD ให้ใส่ **hash** ใน CSP (`script-src 'self' 'sha256-…'`) แทนการเปิด `'unsafe-inline'` และให้ build คำนวณ hash อัตโนมัติ |
| GA4 | โหลดหลังได้ consent เท่านั้นเหมือนเดิม และเพิ่ม domain ของ Google ใน CSP เฉพาะ pack ที่ตั้งค่า `ga4Id` |
| Dependencies | Dependabot รายสัปดาห์ + `npm audit` ใน CI |
| Secrets | ไม่มีในฝั่ง client token สำหรับ deploy เก็บใน GitHub Actions secrets เท่านั้น |
| PDPA | consent banner + หน้านโยบายต่อโรงแรม (ข้อความอยู่ใน pack) |

---

## 5. Scale & reliability

| ด้าน | ประเมิน |
|---|---|
| **Traffic** | 30 โรงแรม × 15k visit ≈ 450k visit ต่อเดือนรวม แต่แยกกันอยู่คนละ project บน CDN ทุกที่จึงอยู่ใน free tier สบาย ๆ |
| **เวลา build** | ราว 15–30 วินาทีต่อโรงแรม (14 หน้า) บวกแปลงรูปครั้งแรกประมาณ 1 นาที (หลังจากนั้นใช้ cache) |
| **CI matrix** | 30 โรงแรม × (build + smoke) ≈ 15–20 นาที ถ้ารันทุกโรงแรมทุกครั้ง → ใช้ **affected-only**: แก้ใน `hotels/x/` build แค่ x แก้โค้ดเทมเพลตถึง build ทุก pack |
| **Failover** | CDN จัดการเอง ถ้า deploy เสีย ให้ rollback ไป deploy ก่อนหน้าด้วยคลิกเดียว |
| **Monitoring** | uptime check ต่อโดเมน (free tier) + Search Console ต่อโรงแรม + แจ้งเตือนเมื่อ CI ล้มผ่าน GitHub |
| **คุณภาพไม่ถอยหลัง** | Lighthouse budget ใน CI ถ้า LCP เกินหรือหน้าหนักเกิน PR จะไม่ผ่าน |

---

## 6. Trade-offs ที่ตัดสินแล้ว

| เรื่อง | เลือก | ยอมเสียอะไร | ทำไมคุ้ม |
|---|---|---|---|
| หลายโรงแรม | Content Pack (B) | เลย์เอาต์เฉพาะโรงแรมทำได้น้อย | แก้บั๊กหรือเพิ่มฟีเจอร์ครั้งเดียวได้ทุกโรงแรม ต้นทุน ฿0 |
| ความต่างของเลย์เอาต์ | `sections[]` (ลำดับและเปิด/ปิด) + variant ที่กำหนดไว้ | ทำ "ดีไซน์ใหม่หมด" ให้ลูกค้ารายเดียวไม่ได้ | เทมเพลตยังเป็นของชิ้นเดียว ถ้าลูกค้าต้องการเลย์เอาต์ต่างจริง ให้ขายเป็นงาน custom แยก |
| Runtime | static ต่อไป | ไม่มีห้องว่าง/ราคาสด และไม่มีฟอร์มที่บันทึกข้อมูลเอง | ไม่มีเซิร์ฟเวอร์ให้ดูแลหรือล่ม ข้อมูลสดอยู่ที่ booking engine อยู่แล้ว |
| CMS | ยังไม่ทำ (ใช้ PR ไปก่อน) | เจ้าของต้องพึ่งคุณระหว่างนี้ | ได้รายได้จากแพ็ก Care และไม่ต้องสร้างแอดมินก่อนมีลูกค้าจริง |
| Hosting | static CDN แยก project ต่อโรงแรม | ต้องตั้ง project และโดเมนทีละที่ | โดเมน analytics และ rollback แยกขาด โรงแรมหนึ่งพังไม่กระทบที่อื่น |

---

## 7. Roadmap

| ระยะ | เมื่อไร | งาน | เสร็จแล้วได้อะไร |
|---|---|---|---|
| **0 พร้อมขาย** | ตอนนี้ (1–2 วัน) | ✅ JSON-LD + sitemap + robots, ✅ GitHub Actions (typecheck, lint, build, Playwright), ✅ pipeline รูป AVIF/WebP, ✅ แกลเลอรีห้อง · ⏳ deploy เดโม (noindex) เลื่อนไปก่อน | มีลิงก์ส่งลูกค้า มีจุดขาย SEO และทุก PR ถูกตรวจอัตโนมัติ |
| **1 ลูกค้ารายแรก** | ก่อนส่งงานรายแรก | แยก `hotels/lomtalay` ออกเป็น pack, alias `@hotel` + `HOTEL` env, schema validation, pipeline รูป, security headers + CSP hash | onboard โรงแรมใหม่ = สร้างโฟลเดอร์ใหม่ 1 โฟลเดอร์ |
| **2 มีลูกค้า Care 3–5 ราย** | เมื่อเริ่มเสียเวลาแก้เนื้อหาเกินสัปดาห์ละ 2 ชั่วโมง | ย้ายเนื้อหาเป็น JSON/MD, git-based CMS (ข้อเสนอ: Sveltia CMS ดู §4.4), CI แบบ affected-only, Looker Studio report template | เจ้าของแก้เอง คุณแค่รีวิว |
| **3 ทบทวนใหม่** | ดูเกณฑ์ใน §8 | ประเมินทางเลือก C (multi-tenant) | — |

---

## 8. สิ่งที่ต้องกลับมาทบทวนเมื่อระบบโต

- **เกิน 30 โรงแรม หรืออยากเปิด self-serve สมัครเอง:** build matrix กับการตั้ง project ทีละที่เริ่มหนัก → พิจารณา multi-tenant (C) โดยใช้ `HotelPack` schema เดิมเป็นตารางใน DB
- **ลูกค้าต้องการห้องว่างหรือราคาสดบนหน้าเว็บ:** ต้องมี edge function เรียก API ของ engine ซึ่งต้องจัดการ secret, rate limit และ cache เพิ่ม → ทำเป็นแพ็กเสริมเฉพาะ engine ที่มี API
- **ลูกค้า 3 รายขึ้นไปขอเลย์เอาต์ที่ `sections[]` ทำไม่ได้:** เพิ่ม variant ของ section ไม่ใช่แยก fork
- **รายงาน Care ใช้เวลาเกิน 30 นาทีต่อโรงแรม:** ทำ report อัตโนมัติจาก GA4 Data API
- **ขาย Template only มากขึ้น:** แยก `@lomtalay/template` เป็น package พร้อม versioning และ changelog เพื่อให้ผู้ซื้ออัปเดตได้

---

## 9. คำถามที่ต้องตัดสินใจ

1. ~~ผู้ให้บริการ static host~~ → **ข้อเสนอ: Cloudflare (Workers Static Assets) deploy จาก GitHub Actions** (2026-12-10)
   - **Vercel:** แผน Hobby ใช้เชิงพาณิชย์ไม่ได้ เว็บลูกค้าต้องใช้ Pro ($20/ที่นั่ง/เดือน) ถ้าเราใช้แค่ static export ก็ไม่คุ้ม
   - **Netlify:** แผนฟรีมี 300 credit ต่อทีมต่อเดือน (bandwidth 20 credit/GB) ใช้ร่วมกันทุกเว็บ ถ้า credit หมด เว็บจะ **หยุดทำงาน** จนถึงรอบบิลถัดไป เสี่ยงเกินไปสำหรับเว็บของโรงแรม
   - **Cloudflare:** request ไปยังไฟล์ static ฟรีไม่จำกัด มี edge ในไทย build ใน CI ของเราเองจึงไม่ติดโควตา build ของ Cloudflare และต่อยอดเป็น edge function ได้เมื่อถึงระยะ 3 (Cloudflare แนะนำ Workers Static Assets สำหรับโปรเจกต์ใหม่ ส่วน Pages ยังใช้ได้)
   - ต้องตรวจตอนตั้งค่าจริง: เงื่อนไขการใช้เชิงพาณิชย์ของแผนฟรี, การรองรับ `_headers` และ preview URL ต่อ PR
2. **ใครเป็นเจ้าของโดเมนและบัญชี host ของลูกค้า:** แนะนำให้ลูกค้าเป็นเจ้าของโดเมน และคุณดูแล project ในบัญชีของคุณตามแพ็ก Care ต้องเขียนไว้ในสัญญาด้วย
3. **ภาษาที่ 3 ของแพ็ก Pro:** [sales-kit.md](sales-kit.md) ระบุไว้ว่าเป็นจีนหรือรัสเซีย ต้องเลือกว่าจะทำภาษาไหนเป็นต้นแบบก่อน เพราะมีผลต่อฟอนต์ (ต้องมีฟอนต์จีน/ซีริลลิก) การตัดคำ และ `hreflang`
