import { describe, expect, it } from "vitest";
import { contactSchema, volunteerSchema, volunteerWhatsapp, whatsapp, tiers } from "@/lib/outreach";
describe("outreach enquiries", () => {
  it("requires a valid email and a meaningful contact message", () => {
    expect(
      contactSchema.safeParse({ name: "Ada", email: "not-an-email", message: "short" }).success,
    ).toBe(false);
    expect(
      contactSchema.safeParse({
        name: " Ada ",
        email: "ada@example.com",
        message: "I would like to help your outreach.",
      }).success,
    ).toBe(true);
  });
  it("requires valid phone and WhatsApp numbers, a Cross River LGA, and skill", () => {
    const data = {
      name: "Ada",
      lga: "Calabar South",
      phone: "+234 707 967 7218",
      whatsappNumber: "+234 800 111 2233",
      skill: "Nurse",
    };
    expect(volunteerSchema.safeParse(data).success).toBe(true);
    expect(volunteerSchema.safeParse({ ...data, phone: "not a phone" }).success).toBe(false);
    expect(volunteerSchema.safeParse({ ...data, whatsappNumber: "123" }).success).toBe(false);
    expect(volunteerSchema.safeParse({ ...data, lga: "Lagos" }).success).toBe(false);
  });
  it("shares encoded volunteer details with the supplied Nigeria contact", () => {
    const url = volunteerWhatsapp({
      name: "Ada & Jane",
      lga: "Calabar South",
      phone: "+234 707 967 7218",
      whatsappNumber: "+234 800 111 2233",
      skill: "Nurse",
    });
    expect(url).toMatch(/^https:\/\/wa.me\/2347079677218\?text=/);
    expect(decodeURIComponent(url)).toContain("Name: Ada & Jane");
    expect(decodeURIComponent(url)).toContain("Phone: +234 707 967 7218");
    expect(decodeURIComponent(url)).toContain("WhatsApp: +234 800 111 2233");
    expect(decodeURIComponent(url)).toContain("LGA: Calabar South");
    expect(url).toContain("%26");
  });
  it("uses the supplied international contact when requested", () => {
    expect(whatsapp("Hello", true)).toBe("https://wa.me/237674269027?text=Hello");
  });
  it("keeps the supplied donation tiers exact", () => {
    expect(tiers.map((t) => t.amount)).toEqual(["₦5,000", "₦20,000", "₦50,000", "₦100,000+"]);
  });
});
