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
  it("accepts a phone or email for volunteers but rejects invalid contact details", () => {
    const data = { name: "Ada", location: "Calabar", skill: "Nurse" };
    expect(volunteerSchema.safeParse({ ...data, contact: "+234 707 967 7218" }).success).toBe(true);
    expect(volunteerSchema.safeParse({ ...data, contact: "ada@example.com" }).success).toBe(true);
    expect(volunteerSchema.safeParse({ ...data, contact: "abc" }).success).toBe(false);
  });
  it("shares encoded volunteer details with the supplied Nigeria contact", () => {
    const url = volunteerWhatsapp({
      name: "Ada & Jane",
      location: "Calabar",
      skill: "Nurse",
      contact: "ada@example.com",
    });
    expect(url).toMatch(/^https:\/\/wa.me\/2347079677218\?text=/);
    expect(decodeURIComponent(url)).toContain("Name: Ada & Jane");
    expect(url).toContain("%26");
  });
  it("uses the supplied international contact when requested", () => {
    expect(whatsapp("Hello", true)).toBe("https://wa.me/237674269027?text=Hello");
  });
  it("keeps the supplied donation tiers exact", () => {
    expect(tiers.map((t) => t.amount)).toEqual(["₦5,000", "₦20,000", "₦50,000", "₦100,000+"]);
  });
});
