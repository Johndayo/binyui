import { describe, expect, it } from "vitest";

import {
  getMissionDisplayType,
  parseMissionBody,
  serializeMissionBody,
} from "@/lib/mission-content";

describe("mission report body metadata", () => {
  it("round-trips project type, impact metrics, and rejection notes with the report body", () => {
    const body = serializeMissionBody("Outreach report text.", {
      displayType: "project",
      impactMetrics: [
        { label: "Patients served", value: "84" },
        { label: "Volunteers", value: "12" },
      ],
      rejectionNote: "Add the outreach date.",
    });

    expect(parseMissionBody(body)).toEqual({
      body: "Outreach report text.",
      displayType: "project",
      impactMetrics: [
        { label: "Patients served", value: "84" },
        { label: "Volunteers", value: "12" },
      ],
      rejectionNote: "Add the outreach date.",
    });
    expect(
      getMissionDisplayType({
        type: "mission_report",
        body,
      }),
    ).toBe("project");
  });

  it("leaves ordinary or malformed report bodies intact", () => {
    expect(parseMissionBody("Legacy report body")).toEqual({
      body: "Legacy report body",
      impactMetrics: [],
    });
    const malformed = "<!--binyui-mission-meta:{bad}-->\nReport text";
    expect(parseMissionBody(malformed)).toEqual({
      body: malformed,
      impactMetrics: [],
    });
  });
});
