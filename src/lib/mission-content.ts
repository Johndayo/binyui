import type { MissionSubmission } from "@/lib/missions";

const metadataPrefix = "<!--binyui-mission-meta:";

export type MissionImpactMetric = {
  label: string;
  value: string;
};

export type MissionBodyMetadata = {
  displayType?: "project";
  impactMetrics?: MissionImpactMetric[];
  rejectionNote?: string;
};

export type ParsedMissionBody = {
  body: string;
  displayType?: "project";
  impactMetrics: MissionImpactMetric[];
  rejectionNote?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseMissionBody(body: string): ParsedMissionBody {
  const emptyResult: ParsedMissionBody = { body, impactMetrics: [] };
  if (!body.startsWith(metadataPrefix)) return emptyResult;

  const markerEnd = body.indexOf("-->", metadataPrefix.length);
  if (markerEnd < 0) return emptyResult;

  let metadata: unknown;
  try {
    metadata = JSON.parse(body.slice(metadataPrefix.length, markerEnd));
  } catch {
    return emptyResult;
  }
  if (!isRecord(metadata)) return emptyResult;

  const metricValues = Array.isArray(metadata.impactMetrics) ? metadata.impactMetrics : [];
  const impactMetrics = metricValues.filter(
    (metric): metric is MissionImpactMetric =>
      isRecord(metric) &&
      typeof metric.label === "string" &&
      typeof metric.value === "string" &&
      Boolean(metric.label.trim()) &&
      Boolean(metric.value.trim()),
  );
  const afterMarker = body.slice(markerEnd + 3).replace(/^\r?\n/, "");

  return {
    body: afterMarker,
    ...(metadata.displayType === "project" ? { displayType: "project" as const } : {}),
    impactMetrics,
    ...(typeof metadata.rejectionNote === "string" && metadata.rejectionNote.trim()
      ? { rejectionNote: metadata.rejectionNote }
      : {}),
  };
}

export function serializeMissionBody(body: string, metadata: MissionBodyMetadata): string {
  const impactMetrics = (metadata.impactMetrics ?? [])
    .filter((metric) => metric.label.trim() && metric.value.trim())
    .map(({ label, value }) => ({ label: label.trim(), value: value.trim() }));
  const marker: MissionBodyMetadata = {
    ...(metadata.displayType === "project" ? { displayType: "project" } : {}),
    ...(impactMetrics.length ? { impactMetrics } : {}),
    ...(metadata.rejectionNote?.trim()
      ? { rejectionNote: metadata.rejectionNote.trim() }
      : {}),
  };

  if (!Object.keys(marker).length) return body;
  return `${metadataPrefix}${JSON.stringify(marker)}-->\n${body}`;
}

export function getMissionDisplayType(
  submission: Pick<MissionSubmission, "type" | "body">,
): MissionSubmission["type"] {
  if (submission.type !== "mission_report") return submission.type;
  return parseMissionBody(submission.body).displayType ?? submission.type;
}

export function getMissionTypeLabel(type: MissionSubmission["type"]): string {
  switch (type) {
    case "mission_report":
      return "Mission report";
    case "field_update":
      return "Field update";
    case "fundraiser":
      return "Fundraiser";
    case "project":
      return "Project";
  }
}
