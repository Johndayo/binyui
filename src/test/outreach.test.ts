import { describe, expect, it } from "vitest";

import { volunteerSchema } from "@/lib/outreach";

describe("volunteer application validation", () => {
  const application = {
    name: "Amina Bassey",
    location: "Calabar",
    skill: "Community outreach",
    contact: "amina@example.com",
    trap: "",
  };

  it("requires an email address for volunteer applications", () => {
    expect(volunteerSchema.safeParse(application).success).toBe(true);
    expect(
      volunteerSchema.safeParse({ ...application, contact: "+234 707 967 7218" }).success,
    ).toBe(false);
  });
});
