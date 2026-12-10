import { expect, test } from "@playwright/test";
import { buildBookingUrl, openInNewTab, parseISODate, sanitizePromo, validateBooking, type BookingEngineConfig, type BookingQuery } from "@/lib/booking";

/** Contract tests: each engine adapter must produce the URL its engine documents. */
const limits = { openInNewTab: false, maxNights: 30, maxAdvanceDays: 365, maxAdults: 6, maxChildren: 4 };
const contact = { lineOa: "@lomtalay", whatsapp: "66800000000" };
const today = new Date(2027, 0, 10); // 2027-01-10, fixed so the tests never drift
const q: BookingQuery = { checkin: "2027-02-01", checkout: "2027-02-04", adults: 2, children: 1, promo: "honey moon!", lang: "en" };

test.describe("parseISODate", () => {
  test("accepts a real calendar date", () => {
    expect(parseISODate("2027-02-28")?.getDate()).toBe(28);
  });
  test("rejects impossible dates instead of rolling them over", () => {
    expect(parseISODate("2027-02-31")).toBeNull();
    expect(parseISODate("2027-13-01")).toBeNull();
    expect(parseISODate("01/02/2027")).toBeNull();
  });
});

test.describe("validateBooking", () => {
  const cfg = { ...limits, engine: "contact" } as BookingEngineConfig;
  test("a normal stay passes", () => {
    expect(validateBooking(q, cfg, today)).toBeNull();
  });
  test("each rule reports its own error", () => {
    expect(validateBooking({ ...q, checkin: "" }, cfg, today)).toBe("missingDates");
    expect(validateBooking({ ...q, checkin: "2027-01-09", checkout: "2027-01-11" }, cfg, today)).toBe("pastDate");
    expect(validateBooking({ ...q, checkin: "2028-02-01", checkout: "2028-02-02" }, cfg, today)).toBe("tooFar");
    expect(validateBooking({ ...q, checkout: "2027-02-01" }, cfg, today)).toBe("checkoutBeforeCheckin");
    expect(validateBooking({ ...q, checkout: "2027-03-10" }, cfg, today)).toBe("tooLong");
    expect(validateBooking({ ...q, adults: 0 }, cfg, today)).toBe("guests");
    expect(validateBooking({ ...q, children: 5 }, cfg, today)).toBe("guests");
  });
});

test("sanitizePromo keeps only URL-safe code characters", () => {
  expect(sanitizePromo("honey moon!")).toBe("HONEYMOON");
  expect(sanitizePromo('"><script>')).toBe("SCRIPT");
  expect(sanitizePromo(undefined)).toBe("");
});

test.describe("buildBookingUrl adapters", () => {
  test("template: fills every placeholder, URL-encoded", () => {
    const cfg: BookingEngineConfig = { ...limits, engine: "template", url: "https://book.example.com/x?a={checkin}&d={checkout}&ad={adults}&ch={children}&p={promo}&l={lang}" };
    const url = new URL(buildBookingUrl(q, cfg, contact));
    expect(Object.fromEntries(url.searchParams)).toEqual({ a: "2027-02-01", d: "2027-02-04", ad: "2", ch: "1", p: "HONEYMOON", l: "en" });
  });

  test("template: refuses a non-http(s) engine URL", () => {
    const cfg: BookingEngineConfig = { ...limits, engine: "template", url: "javascript:alert(1)//{checkin}" };
    expect(() => buildBookingUrl(q, cfg, contact)).toThrow();
  });

  test("cloudbeds: params go after # and children are `kids`", () => {
    const cfg: BookingEngineConfig = { ...limits, engine: "cloudbeds", url: "https://hotels.cloudbeds.com/reservation/AbCdEf#old" };
    const url = buildBookingUrl(q, cfg, contact);
    expect(url.startsWith("https://hotels.cloudbeds.com/reservation/AbCdEf#")).toBe(true);
    const hash = new URLSearchParams(url.split("#")[1]);
    expect(Object.fromEntries(hash)).toEqual({ checkin: "2027-02-01", checkout: "2027-02-04", adults: "2", kids: "1", promo: "HONEYMOON" });
  });

  test("contact: Thai guests go to LINE, others to WhatsApp, both with the dates pre-filled", () => {
    const cfg: BookingEngineConfig = { ...limits, engine: "contact" };
    const th = buildBookingUrl({ ...q, lang: "th" }, cfg, contact);
    expect(th).toMatch(/^https:\/\/line\.me\/R\/oaMessage\/%40lomtalay\//);
    expect(decodeURIComponent(th)).toContain("2027-02-01");
    const en = buildBookingUrl(q, cfg, contact);
    expect(en).toMatch(/^https:\/\/wa\.me\/66800000000\?text=/);
    expect(decodeURIComponent(en)).toContain("2027-02-04");
  });
});

test.describe("openInNewTab", () => {
  test("blocked pop-up → false (caller offers the same tab)", () => {
    expect(openInNewTab("https://book.example.com/", () => null)).toBe(false);
  });
  test("opened → true, and the new tab loses its opener", () => {
    const win = { opener: {} } as unknown as Window;
    let target = "";
    expect(
      openInNewTab("https://book.example.com/", (_u, t) => {
        target = t;
        return win;
      }),
    ).toBe(true);
    expect(target).toBe("_blank");
    expect(win.opener).toBeNull();
  });
});
