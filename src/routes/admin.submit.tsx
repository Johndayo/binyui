import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/outreach/shared";
import { useStaffProfile } from "@/components/outreach/staff-gate";
import { pageHead } from "@/lib/outreach";
import { missionPdfAccept, missionPhotoAccept, missionSubmissionTypes } from "@/lib/missions";
import { serializeMissionBody } from "@/lib/mission-content";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/submit")({
  head: () =>
    pageHead("Submit a mission update", "Prepare a report or field update for Binyui review."),
  component: MissionSubmissionForm,
});

const imageContentTypes: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

type UploadedObject = { bucket: "reports-pdfs" | "mission-photos"; path: string };
const maxCoverPhotoBytes = 5 * 1024 * 1024;
const maxPdfBytes = 10 * 1024 * 1024;

async function removeUploadedObjects(objects: UploadedObject[]) {
  const errors: string[] = [];
  for (const bucket of ["reports-pdfs", "mission-photos"] as const) {
    const paths = objects.filter((object) => object.bucket === bucket).map((object) => object.path);
    if (!paths.length) continue;
    try {
      const { error } = await supabase.storage.from(bucket).remove(paths);
      if (error) errors.push(`${bucket}: ${error.message}`);
    } catch (error) {
      errors.push(
        `${bucket}: ${error instanceof Error ? error.message : "cleanup request failed"}`,
      );
    }
  }
  return errors;
}

function MissionSubmissionForm() {
  const profile = useStaffProfile();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [coverPhoto, setCoverPhoto] = useState<File | null>(null);
  const [pdf, setPdf] = useState<File | null>(null);
  const [coverPhotoError, setCoverPhotoError] = useState("");
  const [pdfError, setPdfError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  function selectCoverPhoto(file: File | undefined) {
    const extension = file?.name.split(".").pop()?.toLowerCase() ?? "";
    const expectedType = imageContentTypes[extension];
    if (file && (!expectedType || (file.type !== "" && file.type !== expectedType))) {
      setCoverPhoto(null);
      setCoverPhotoError("Choose a WEBP, JPG, JPEG, or PNG image.");
      return false;
    }
    if (file && file.size > maxCoverPhotoBytes) {
      setCoverPhoto(null);
      setCoverPhotoError("The cover photo must be 5 MB or smaller.");
      return false;
    }
    setCoverPhoto(file ?? null);
    setCoverPhotoError("");
    return true;
  }

  function selectPdf(file: File | undefined) {
    if (
      file &&
      (!/\.pdf$/i.test(file.name) || (file.type !== "" && file.type !== "application/pdf"))
    ) {
      setPdf(null);
      setPdfError("Choose a PDF document with a .pdf file extension.");
      return false;
    }
    if (file && file.size > maxPdfBytes) {
      setPdf(null);
      setPdfError("The PDF report must be 10 MB or smaller.");
      return false;
    }
    setPdf(file ?? null);
    setPdfError("");
    return true;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (coverPhotoError || pdfError) {
      setFeedback(coverPhotoError || pdfError);
      return;
    }

    const form = event.currentTarget;
    const fields = new FormData(form);
    const type = missionSubmissionTypes.find((value) => value === fields.get("type"));
    if (!type) {
      setFeedback("Choose a valid submission type.");
      return;
    }
    if (!coverPhoto) {
      setFeedback("Choose a cover photo before submitting.");
      return;
    }

    const fullReport = String(fields.get("body") ?? "").trim();
    const impactMetrics = [
      {
        label: "Patients served",
        value: String(fields.get("patients_served") ?? "").trim(),
      },
      {
        label: "Volunteers",
        value: String(fields.get("volunteers_count") ?? "").trim(),
      },
    ].filter((metric) => metric.value);
    if (
      impactMetrics.some((metric) => !/^\d+$/.test(metric.value)) ||
      !fullReport
    ) {
      setFeedback("Enter whole numbers for impact metrics and provide the full report.");
      return;
    }

    setBusy(true);
    setFeedback("");
    const uploaded: UploadedObject[] = [];

    try {
      let pdfUrl: string | null = null;
      if (pdf) {
        const path = `${profile.id}/${crypto.randomUUID()}.pdf`;
        const { error } = await supabase.storage.from("reports-pdfs").upload(path, pdf, {
          contentType: "application/pdf",
          upsert: false,
        });
        if (error) {
          setFeedback(`Could not upload the PDF: ${error.message}`);
          return;
        }
        uploaded.push({ bucket: "reports-pdfs", path });
        pdfUrl = supabase.storage.from("reports-pdfs").getPublicUrl(path).data.publicUrl;
      }

      const extension = coverPhoto.name.split(".").pop()?.toLowerCase() ?? "";
      const contentType = imageContentTypes[extension];
      if (!contentType) {
        const cleanupErrors = await removeUploadedObjects(uploaded);
        const cleanupMessage = cleanupErrors.length
          ? ` File cleanup failed: ${cleanupErrors.join("; ")}.`
          : "";
        setFeedback(`Unsupported cover photo format.${cleanupMessage}`);
        return;
      }
      const photoPath = `${profile.id}/${crypto.randomUUID()}.${extension}`;
      const { error: photoUploadError } = await supabase.storage
        .from("mission-photos")
        .upload(photoPath, coverPhoto, {
          contentType,
          upsert: false,
        });
      if (photoUploadError) {
        const cleanupErrors = await removeUploadedObjects(uploaded);
        const cleanupMessage = cleanupErrors.length
          ? ` Cleanup failed: ${cleanupErrors.join("; ")}.`
          : "";
        setFeedback(`Could not upload the cover photo: ${photoUploadError.message}.${cleanupMessage}`);
        return;
      }
      uploaded.push({ bucket: "mission-photos", path: photoPath });
      const coverPhotoUrl = supabase.storage.from("mission-photos").getPublicUrl(photoPath).data
        .publicUrl;

      const databaseType = type === "project" ? "mission_report" : type;
      const body = serializeMissionBody(fullReport, {
        ...(type === "project" ? { displayType: "project" as const } : {}),
        impactMetrics,
      });
      const { error } = await supabase.from("missions_reports").insert({
        title: String(fields.get("title") ?? "").trim(),
        type: databaseType,
        location_lga: String(fields.get("location_lga") ?? "").trim(),
        event_date: String(fields.get("event_date") ?? ""),
        summary: String(fields.get("summary") ?? "").trim(),
        body,
        pdf_url: pdfUrl,
        photo_urls: [coverPhotoUrl],
        submitted_by: profile.id,
        status: "pending",
        published_at: null,
      });
      if (error) {
        const cleanupErrors = await removeUploadedObjects(uploaded);
        const cleanupMessage = cleanupErrors.length
          ? ` File cleanup failed: ${cleanupErrors.join("; ")}.`
          : "";
        setFeedback(`Could not submit the report: ${error.message}.${cleanupMessage}`);
        return;
      }

      form.reset();
      setTitle("");
      setSummary("");
      setCoverPhoto(null);
      setPdf(null);
      setCoverPhotoError("");
      setPdfError("");
      setFeedback("Your submission was sent for Chairman review.");
    } catch (error) {
      const cleanupErrors = await removeUploadedObjects(uploaded);
      const cleanupMessage = cleanupErrors.length
        ? ` File cleanup failed: ${cleanupErrors.join("; ")}.`
        : "";
      setFeedback(
        `Submission failed: ${
          error instanceof Error ? error.message : "the request could not complete"
        }.${cleanupMessage}`,
      );
    } finally {
      setBusy(false);
    }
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
          <form className="outreach-form mission-submission-form" onSubmit={submit}>
            <div className="form-grid">
              <label className="field" htmlFor="mission-title">
                Title
                <input
                  id="mission-title"
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={80}
                  disabled={busy}
                />
                <span className="upload-help" aria-live="polite">
                  {title.length}/80 characters
                </span>
              </label>
              <label className="field" htmlFor="mission-type">
                Post type
                <select
                  id="mission-type"
                  name="type"
                  required
                  defaultValue="mission_report"
                  disabled={busy}
                >
                  <option value="mission_report">Mission report</option>
                  <option value="project">Project</option>
                  <option value="fundraiser">Fundraiser</option>
                  <option value="field_update">Field update</option>
                </select>
              </label>
              <label className="field" htmlFor="mission-lga">
                Location
                <input
                  id="mission-lga"
                  name="location_lga"
                  placeholder="Calabar South, Cross River"
                  required
                  maxLength={120}
                  disabled={busy}
                />
              </label>
              <label className="field" htmlFor="mission-date">
                Mission date
                <input id="mission-date" name="event_date" type="date" required disabled={busy} />
              </label>
            </div>
            <label className="field" htmlFor="mission-summary">
              Summary
              <textarea
                id="mission-summary"
                name="summary"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                required
                rows={3}
                maxLength={240}
                disabled={busy}
              />
              <span className="upload-help" aria-live="polite">
                {summary.length}/240 characters
              </span>
            </label>
            <label className="field" htmlFor="mission-body">
              Full report / body
              <textarea id="mission-body" name="body" required rows={8} disabled={busy} />
            </label>
            <fieldset className="impact-metrics-fields" disabled={busy}>
              <legend>Impact metrics (optional)</legend>
              <div className="form-grid">
                <label className="field" htmlFor="mission-patients-served">
                  Patients served
                  <input
                    id="mission-patients-served"
                    name="patients_served"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                  />
                </label>
                <label className="field" htmlFor="mission-volunteers-count">
                  Volunteers count
                  <input
                    id="mission-volunteers-count"
                    name="volunteers_count"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                  />
                </label>
              </div>
            </fieldset>
            <label className="field" htmlFor="mission-cover-photo">
              Cover photo
              <input
                id="mission-cover-photo"
                name="cover_photo"
                type="file"
                accept={missionPhotoAccept}
                required
                aria-invalid={Boolean(coverPhotoError)}
                aria-describedby={coverPhotoError ? "mission-cover-photo-error" : undefined}
                disabled={busy}
                onChange={(event) => {
                  setFeedback("");
                  if (!selectCoverPhoto(event.currentTarget.files?.[0])) {
                    event.currentTarget.value = "";
                  }
                }}
              />
              <span className="upload-help">
                WEBP, JPG, JPEG, or PNG only; maximum 5 MB.{" "}
                {coverPhoto?.name ?? "No cover photo selected."}
              </span>
              {coverPhotoError && (
                <span className="field-error" id="mission-cover-photo-error" role="alert">
                  {coverPhotoError}
                </span>
              )}
            </label>
            <label className="field" htmlFor="mission-pdf">
              Report document (optional PDF)
              <input
                id="mission-pdf"
                name="pdf"
                type="file"
                accept={missionPdfAccept}
                aria-invalid={Boolean(pdfError)}
                aria-describedby={pdfError ? "mission-pdf-error" : undefined}
                disabled={busy}
                onChange={(event) => {
                  setFeedback("");
                  if (!selectPdf(event.currentTarget.files?.[0])) {
                    event.currentTarget.value = "";
                  }
                }}
              />
              <span className="upload-help">
                PDF only; maximum 10 MB. {pdf?.name ?? "No document selected."}
              </span>
              {pdfError && (
                <span className="field-error" id="mission-pdf-error" role="alert">
                  {pdfError}
                </span>
              )}
            </label>
            <p className="form-note">
              Your cover photo and account are attached automatically. Every submission starts
              pending and must be reviewed by the Chairman.
            </p>
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? "Uploading and submitting…" : "Submit for review"}
              {!busy && <ArrowUpRight size={17} />}
            </button>
            {feedback && (
              <p
                className={`form-feedback ${feedback.startsWith("Your submission") ? "success" : ""}`}
                role="status"
              >
                {feedback}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
