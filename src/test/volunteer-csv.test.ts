import { describe, expect, it } from "vitest";

import { createCsv } from "@/lib/volunteer-csv";

describe("volunteer CSV export", () => {
  it("quotes fields, escapes quotes and newlines, and prevents spreadsheet formulas", () => {
    const csv = createCsv(
      ["name", "contact", "notes"],
      [
        {
          name: 'Ayo, "Ada"',
          contact: "+234 800 000 0000",
          notes: "first line\nsecond line",
        },
        { name: '=HYPERLINK("https://example.com")', contact: "", notes: "" },
      ],
    );

    expect(csv).toBe(
      `\uFEFF"name","contact","notes"\r\n"Ayo, ""Ada""","'+234 800 000 0000","first line\nsecond line"\r\n"'=HYPERLINK(""https://example.com"")","",""`,
    );
  });
});
