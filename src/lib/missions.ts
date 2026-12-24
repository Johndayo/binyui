export const missionSubmissionTypes = ["mission_report", "fundraiser", "field_update"] as const;
export const missionSubmissionStatuses = ["draft", "pending", "approved", "rejected"] as const;

export type MissionSubmission = {
  id: string;
  title: string;
  type: (typeof missionSubmissionTypes)[number];
  location_lga: string;
  event_date: string;
  summary: string;
  body: string;
  pdf_url: string | null;
  photo_urls: string[];
  submitted_by: string;
  status: (typeof missionSubmissionStatuses)[number];
  published_at: string | null;
};

export const missionSubmissions: readonly MissionSubmission[] = [];

export const missionPdfAccept = ".pdf,application/pdf";
export const missionPhotoAccept =
  ".webp,.jpg,.jpeg,.png,image/webp,image/jpeg,image/png";
