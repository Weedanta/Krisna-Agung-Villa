import { describe, expect, it } from "vitest";
import { whatsappLink, normalizePhone } from "./whatsapp";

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
