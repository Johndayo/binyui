import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/outreach/shared";
import { pageHead } from "@/lib/outreach";
import {
  missionPdfAccept,
  missionPhotoAccept,
  missionSubmissionTypes,
  type MissionSubmission,
} from "@/lib/missions";

export const Route = createFileRoute("/admin/submit")({
  head: () =>
    pageHead("Submit a mission update", "Prepare a report or field update for Binyui review."),
  component: MissionSubmissionForm,
});

const allowedPhotoTypes = new Set(["image/webp", "image/jpeg", "image/png"]);

function MissionSubmissionForm() {
  const [pdfName, setPdfName] = useState("");
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [pdfError, setPdfError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [preview, setPreview] = useState<MissionSubmission | null>(null);

  function selectPdf(file: File | undefined) {
    if (
      file &&
      (!/\.pdf$/i.test(file.name) || (file.type !== "" && file.type !== "application/pdf"))
    ) {
      setPdfName("");
      setPdfError("Choose a PDF document with a .pdf file extension.");
      return false;
    }
    setPdfName(file?.name ?? "");
    setPdfError("");
    return true;
  }

  function selectPhotos(files: FileList | null) {
    const selected = Array.from(files ?? []);
    const invalid = selected.some(
      (file) =>
        !/\.(webp|jpe?g|png)$/i.test(file.name) ||
        (file.type !== "" && !allowedPhotoTypes.has(file.type)),
    );
    if (invalid) {
      setPhotoNames([]);
      setPhotoError("Photos must be WEBP, JPG, JPEG, or PNG files.");
      return false;
    }
    setPhotoNames(selected.map((file) => file.name));
    setPhotoError("");
    return true;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pdfError || photoError) {
      setFeedback(pdfError || photoError);
      return;
    }
    const data = new FormData(event.currentTarget);
    const type = missionSubmissionTypes.find((value) => value === data.get("type"));
    if (!type) {
      setFeedback("Choose a valid submission type.");
      return;
    }
    const submission: MissionSubmission = {
      id: `draft-${Date.now()}`,
      title: String(data.get("title") ?? ""),
      type,
      location_lga: String(data.get("location_lga") ?? ""),
      event_date: String(data.get("event_date") ?? ""),
      summary: String(data.get("summary") ?? ""),
      body: String(data.get("body") ?? ""),
      pdf_url: null,
      photo_urls: [],
      submitted_by: "Staff session not connected",
      status: "draft",
      published_at: null,
    };
    setPreview(submission);
    setFeedback(
      "Draft preview created in this page only. No information or files have been uploaded or saved.",
    );
  }

  return (
    <>
      <PageIntro
        eyebrow="STAFF SUBMISSION"
        title="Submit a mission update"
        description="Prepare a report, fundraiser, or field update for Chairman review."
      />
      <section className="section container">
        <div className="admin-panel">
          <p className="admin-notice" role="note">
            UI scaffold only: submissions and selected files stay in this browser. Upload and
            storage are not connected.
          </p>
          <form className="outreach-form mission-submission-form" onSubmit={submit}>
            <div className="form-grid">
              <label className="field" htmlFor="mission-title">
                Title
                <input id="mission-title" name="title" required maxLength={160} />
              </label>
              <label className="field" htmlFor="mission-type">
                Submission type
                <select id="mission-type" name="type" required defaultValue="mission_report">
                  <option value="mission_report">Mission report</option>
                  <option value="fundraiser">Fundraiser</option>
                  <option value="field_update">Field update</option>
                </select>
              </label>
              <label className="field" htmlFor="mission-lga">
                Location (LGA)
                <input id="mission-lga" name="location_lga" required maxLength={120} />
              </label>
              <label className="field" htmlFor="mission-date">
                Event date
                <input id="mission-date" name="event_date" type="date" required />
              </label>
            </div>
            <label className="field" htmlFor="mission-summary">
              Summary
              <textarea id="mission-summary" name="summary" required rows={3} maxLength={500} />
            </label>
            <label className="field" htmlFor="mission-body">
              Full report
              <textarea id="mission-body" name="body" required rows={8} />
            </label>
            <label className="field" htmlFor="mission-pdf">
              Report document (PDF)
              <input
                id="mission-pdf"
                name="pdf"
                type="file"
                accept={missionPdfAccept}
                aria-invalid={Boolean(pdfError)}
                aria-describedby={pdfError ? "mission-pdf-error" : undefined}
                onChange={(event) => {
                  setFeedback("");
                  if (!selectPdf(event.currentTarget.files?.[0])) {
                    event.currentTarget.value = "";
                  }
                }}
              />
              <span className="upload-help">PDF only. {pdfName || "No document selected."}</span>
              {pdfError && (
                <span className="field-error" id="mission-pdf-error" role="alert">
                  {pdfError}
                </span>
              )}
            </label>
            <label className="field" htmlFor="mission-photos">
              Photos
              <input
                id="mission-photos"
                name="photos"
                type="file"
                accept={missionPhotoAccept}
                multiple
                aria-invalid={Boolean(photoError)}
                aria-describedby={photoError ? "mission-photos-error" : undefined}
                onChange={(event) => {
                  setFeedback("");
                  if (!selectPhotos(event.currentTarget.files)) {
                    event.currentTarget.value = "";
                  }
                }}
              />
              <span className="upload-help">
                WEBP, JPG, JPEG, or PNG only.{" "}
                {photoNames.length ? photoNames.join(", ") : "No photos selected."}
              </span>
              {photoError && (
                <span className="field-error" id="mission-photos-error" role="alert">
                  {photoError}
                </span>
              )}
            </label>
            <p className="form-note">
              Submission ID, submitter, status, and publication date are managed by the workflow
              when it is connected.
            </p>
            <button className="button primary" type="submit">
              Preview draft <ArrowUpRight size={17} />
            </button>
            {feedback && (
              <p className="form-feedback" role="status">
                {feedback}
              </p>
            )}
          </form>
          {preview && (
            <section className="draft-preview" aria-label="Draft preview">
              <h2>Draft preview</h2>
              <p>
                <strong>{preview.title}</strong> · {preview.type.replaceAll("_", " ")} ·{" "}
                {preview.location_lga}
              </p>
              <p>{preview.summary}</p>
              <span>Status: {preview.status}</span>
            </section>
          )}
        </div>
      </section>
    </>
  );
}
