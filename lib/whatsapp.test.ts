import { describe, expect, it } from "vitest";
import { buildInquiryMessage, formatPhone, whatsappLink, normalizePhone } from "./whatsapp";

describe("normalizePhone", () => {
  it("strips formatting and converts a local 0 prefix to Indonesia's 62", () => {
    expect(normalizePhone("+62 822-2163-0000")).toBe("6282221630000");
    expect(normalizePhone("0822 2163 0000")).toBe("6282221630000");
    expect(normalizePhone("+61 412 345 678")).toBe("61412345678");
  });

  it("returns null when there are too few digits", () => {
    expect(normalizePhone("12")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
});

describe("whatsappLink", () => {
  it("builds a wa.me link with an encoded message", () => {
    expect(whatsappLink("6282200000000", "Hi, I'm interested in Villa Sora – https://x.test/p/sora")).toBe(
      "https://wa.me/6282200000000?text=Hi%2C%20I'm%20interested%20in%20Villa%20Sora%20%E2%80%93%20https%3A%2F%2Fx.test%2Fp%2Fsora",
    );
  });

  it("omits the text parameter when there is no message", () => {
    expect(whatsappLink("6282200000000")).toBe("https://wa.me/6282200000000");
  });
});

describe("formatPhone", () => {
  it("formats an Indonesian mobile number the way the brochure writes it", () => {
    expect(formatPhone("6281226621965")).toBe("+62 812-2662-1965");
  });

  it("leaves other numbers as plain international digits", () => {
    expect(formatPhone("61412345678")).toBe("+61412345678");
  });
});

describe("buildInquiryMessage", () => {
  it("writes a site-visit request with the visitor's details and message", () => {
    expect(
      buildInquiryMessage({
        intent: "viewing",
        name: " Anna Müller ",
        country: "Germany",
        villa: "Ravisha",
        preferredDate: "2026-12-04",
        message: "Two adults, arriving by car.",
        pageUrl: "https://lovinasky.com/properties/ravisha",
      }),
    ).toBe(
      [
        "Hi Lovina Sky,",
        "I'd like to arrange a private site visit.",
        "Name: Anna Müller\nCountry: Germany\nVilla type: Ravisha\nPreferred visit date: Friday, 4 December 2026\nPage: https://lovinasky.com/properties/ravisha",
        "Message:\nTwo adults, arriving by car.",
      ].join("\n\n"),
    );
  });

  it("uses a picked quick request as the opening line", () => {
    expect(buildInquiryMessage({ intent: "general", name: "Budi", request: "Could you share the managed-rental illustration for Aruna?" })).toBe(
      "Hi Lovina Sky,\n\nCould you share the managed-rental illustration for Aruna?\n\nName: Budi",
    );
  });

  it("adds the campaign reference after the details", () => {
    expect(buildInquiryMessage({ intent: "general", name: "Budi", ref: "instagram / paid / ravisha-launch" })).toBe(
      "Hi Lovina Sky,\n\nI have a question about Lovina Sky.\n\nName: Budi\nRef: instagram / paid / ravisha-launch",
    );
  });

  it("leaves out empty fields, and the visit date unless a visit is requested", () => {
    expect(buildInquiryMessage({ intent: "negotiate", name: "Budi", country: "", preferredDate: "2026-12-04", message: "  " })).toBe(
      "Hi Lovina Sky,\n\nI'd like to receive the price list and payment schedule.\n\nName: Budi",
    );
  });
});
