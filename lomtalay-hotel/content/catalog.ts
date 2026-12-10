/**
 * Rooms, packages and reviews — the data a hotel changes most often.
 * Prices are lead-in (lowest-season) prices per night in THB, incl. tax, service & breakfast.
 */
import type { Offer, Review, Room } from "./types";

export const rooms: Room[] = [
  {
    slug: "garden-deluxe",
    name: { th: "การ์เดน ดีลักซ์", en: "Garden Deluxe" },
    tagline: { th: "สงบ ร่มรื่น ท่ามกลางสวนเขตร้อน", en: "Calm and shaded in a tropical garden" },
    description: {
      th: "ห้องพักชั้นล่างที่เปิดออกสู่สวนส่วนตัว พื้นไม้และผ้าลินินโทนธรรมชาติ เหมาะกับคู่รักที่อยากพักผ่อนแบบเงียบ ๆ ใกล้สระว่ายน้ำ",
      en: "A ground-floor room opening onto a private garden, with timber floors and natural linen. Ideal for couples who want quiet, close to the pool.",
    },
    sizeSqm: 36,
    maxGuests: 2,
    bed: { th: "คิงไซซ์ 1 เตียง", en: "1 king bed" },
    view: { th: "สวน", en: "Garden" },
    priceFrom: 3900,
    amenities: {
      th: ["ระเบียงส่วนตัว", "ฝักบัวเรนชาวเวอร์", "Wi-Fi ความเร็วสูง", "เครื่องชงกาแฟ", "มินิบาร์", "แอร์และพัดลมเพดาน"],
      en: ["Private terrace", "Rain shower", "High-speed Wi-Fi", "Coffee machine", "Minibar", "A/C and ceiling fan"],
    },
    images: ["/images/room-garden.webp", "/images/room-garden-2.webp", "/images/room-garden-3.webp", "/images/armchair.webp"],
  },
  {
    slug: "cliff-view-room",
    name: { th: "คลิฟ วิว รูม", en: "Cliff View Room" },
    tagline: { th: "หน้าต่างกว้างรับวิวผาหินปูน", en: "Wide windows framing the limestone cliffs" },
    description: {
      th: "ห้องชั้นบนแสงธรรมชาติเต็มห้อง มองเห็นผาหินปูนและยอดมะพร้าว มีมุมนั่งทำงานสำหรับแขกที่พักยาว",
      en: "A bright upper-floor room looking out to the cliffs and palm tops, with a work corner for longer stays.",
    },
    sizeSqm: 42,
    maxGuests: 3,
    bed: { th: "คิงไซซ์ 1 เตียง + โซฟาเบด", en: "1 king bed + sofa bed" },
    view: { th: "ผาหินปูน", en: "Cliffs" },
    priceFrom: 4900,
    amenities: {
      th: ["ระเบียง", "อ่างอาบน้ำ", "โต๊ะทำงาน", "Wi-Fi ความเร็วสูง", "สมาร์ททีวี", "เครื่องชงกาแฟ"],
      en: ["Balcony", "Bathtub", "Work desk", "High-speed Wi-Fi", "Smart TV", "Coffee machine"],
    },
    images: ["/images/room-cliff.webp", "/images/room-cliff-3.webp", "/images/room-cliff-2.webp", "/images/terrace.webp"],
  },
  {
    slug: "sea-view-suite",
    name: { th: "ซี วิว สวีท", en: "Sea View Suite" },
    tagline: { th: "เปิดประตูกระจก เจอทะเลอันดามัน", en: "Slide open the glass — the Andaman is right there" },
    description: {
      th: "สวีทหน้าทะเลพร้อมระเบียงกว้าง ดูพระอาทิตย์ตกได้จากเตียง แขกห้องนี้ได้รับค็อกเทลยามเย็นทุกวัน",
      en: "A sea-facing suite with a wide terrace — watch the sunset from bed. Includes a daily sunset cocktail.",
    },
    sizeSqm: 55,
    maxGuests: 3,
    bed: { th: "คิงไซซ์ 1 เตียง", en: "1 king bed" },
    view: { th: "ทะเล", en: "Sea" },
    priceFrom: 7400,
    amenities: {
      th: ["ระเบียงหน้าทะเล", "อ่างอาบน้ำวิวทะเล", "ค็อกเทลยามเย็น", "มินิบาร์ฟรี", "ลำโพงบลูทูธ", "ชุดคลุมอาบน้ำ"],
      en: ["Sea-front terrace", "Sea-view bathtub", "Sunset cocktail", "Free minibar", "Bluetooth speaker", "Bathrobes"],
    },
    images: ["/images/room-seaview.webp", "/images/room-seaview-2.webp", "/images/room-seaview-3.webp", "/images/sunset-bar.webp"],
  },
  {
    slug: "canopy-pool-villa",
    name: { th: "แคโนปี้ พูลวิลล่า", en: "Canopy Pool Villa" },
    tagline: { th: "วิลล่าใต้ร่มไม้ พร้อมสระส่วนตัว", en: "A villa under the canopy with its own pool" },
    description: {
      th: "วิลล่าหลังคาสูงโปร่ง ผนังกระจกเปิดรับป่าเขตร้อน มีสระส่วนตัวและศาลาอาบแดด เหมาะกับฮันนีมูนหรือครอบครัวเล็ก",
      en: "A high-ceilinged villa with glass walls onto the rainforest, a private pool and sun sala. Made for honeymoons and small families.",
    },
    sizeSqm: 90,
    maxGuests: 4,
    bed: { th: "คิงไซซ์ 1 เตียง + เตียงเดี่ยว 2 เตียง", en: "1 king + 2 single beds" },
    view: { th: "ป่าและสระส่วนตัว", en: "Forest & private pool" },
    priceFrom: 11900,
    amenities: {
      th: ["สระว่ายน้ำส่วนตัว", "ศาลาอาบแดด", "อาหารเช้าลอยน้ำ 1 ครั้ง", "บัตเลอร์ผ่าน LINE", "ห้องนั่งเล่นแยก", "เครื่องเสียง"],
      en: ["Private pool", "Sun sala", "One floating breakfast", "Butler via LINE", "Separate living room", "Sound system"],
    },
    images: ["/images/room-pool.webp", "/images/room-pool-2.webp", "/images/room-pool-3.webp", "/images/room-pool-4.webp", "/images/palms-sunset.webp"],
  },
];

export const offers: Offer[] = [
  {
    id: "stay3",
    title: { th: "พัก 3 คืน จ่าย 2", en: "Stay 3, pay 2" },
    body: { th: "สำหรับวันธรรมดา ช่วง Green Season", en: "Weekdays in Green Season" },
    includes: { th: ["อาหารเช้าทุกวัน", "เช็คเอาท์ 14:00", "รถรับส่งสนามบินขาเข้า"], en: ["Daily breakfast", "2 pm checkout", "Arrival airport transfer"] },
    price: 7800,
    unit: { th: "/3 คืน", en: "/3 nights" },
    promo: "STAY3",
  },
  {
    id: "honeymoon",
    featured: true,
    title: { th: "ฮันนีมูนริมผา", en: "Cliffside honeymoon" },
    body: { th: "2 คืนใน Sea View Suite พร้อมดินเนอร์บนหาด", en: "2 nights in a Sea View Suite with a beach dinner" },
    includes: { th: ["ดินเนอร์ส่วนตัวบนหาด", "สปาคู่ 90 นาที", "จัดเตียงกลีบดอกไม้", "รถรับส่งไป-กลับ"], en: ["Private beach dinner", "90-min couple spa", "Flower bed turndown", "Return airport transfer"] },
    price: 18900,
    unit: { th: "/2 คืน", en: "/2 nights" },
    promo: "HONEYMOON",
  },
  {
    id: "family",
    title: { th: "ครอบครัวเที่ยวเกาะ", en: "Family island escape" },
    body: { th: "2 คืนใน Canopy Pool Villa สำหรับ 2 ผู้ใหญ่ 2 เด็ก", en: "2 nights in a Canopy Pool Villa for 2 adults + 2 kids" },
    includes: { th: ["ทริปเรือหางยาวครึ่งวัน", "อาหารเช้าลอยน้ำ", "เด็กทานอาหารฟรี"], en: ["Half-day longtail trip", "Floating breakfast", "Kids eat free"] },
    price: 25900,
    unit: { th: "/2 คืน", en: "/2 nights" },
    promo: "FAMILY",
  },
];

/** Sample reviews for the demo. Replace with real, attributable reviews (or a review widget) for a live hotel. */
export const reviewSummary = { score: 9.4, outOf: 10, count: 1286, source: "Google + OTA" };

export const reviews: Review[] = [
  { name: "Ploy S.", from: "กรุงเทพฯ", rating: 5, source: "Google", text: "พนักงานใส่ใจมาก ทักไลน์ขอห้องวิวทะเลตอนวันเกิดก็จัดให้ พร้อมเค้กเล็ก ๆ ประทับใจสุด ๆ" },
  { name: "Mark & Jess", from: "Perth, AU", rating: 5, source: "Google", text: "Booked direct and got the late checkout — made the last day perfect. Kids loved the longtail trip." },
  { name: "Anan K.", from: "เชียงใหม่", rating: 5, source: "Google", text: "เงียบสงบ เดินไปหาดได้ อาหารเช้าอร่อย คุ้มกว่าจองผ่านแอปเพราะได้สิทธิพิเศษเพิ่ม" },
  { name: "Lena M.", from: "Berlin, DE", rating: 5, source: "Google", text: "The sunset from the Sea View Suite terrace is unreal. Quiet, beautiful, and the team answers WhatsApp in minutes." },
  { name: "คุณนุ่น", from: "ภูเก็ต", rating: 4, source: "Google", text: "พูลวิลล่าสวยตรงปก สระส่วนตัวสะอาด อยากให้มีเมนูมังสวิรัติเพิ่มอีกนิด" },
  { name: "Daniel R.", from: "Singapore", rating: 5, source: "Google", text: "Easy 35-minute transfer from the airport. Spa was the highlight of our trip." },
];
