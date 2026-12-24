import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageIntro } from "@/components/outreach/shared";
import { useStaffProfile } from "@/components/outreach/staff-gate";
import { pageHead } from "@/lib/outreach";
import { missionPdfAccept, missionPhotoAccept, missionSubmissionTypes } from "@/lib/missions";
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
  const [pdf, setPdf] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [pdfError, setPdfError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  function selectPdf(file: File | undefined) {
    if (
      file &&
      (!/\.pdf$/i.test(file.name) || (file.type !== "" && file.type !== "application/pdf"))
    ) {
      setPdf(null);
      setPdfError("Choose a PDF document with a .pdf file extension.");
      return false;
    }
    setPdf(file ?? null);
    setPdfError("");
    return true;
  }

  function selectPhotos(files: FileList | null) {
    const selected = Array.from(files ?? []);
    const invalid = selected.some((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      return (
        !imageContentTypes[extension] ||
        (file.type !== "" && file.type !== imageContentTypes[extension])
      );
    });
    if (invalid) {
      setPhotos([]);
      setPhotoError("Photos must be WEBP, JPG, JPEG, or PNG files.");
      return false;
    }
    setPhotos(selected);
    setPhotoError("");
    return true;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pdfError || photoError) {
      setFeedback(pdfError || photoError);
      return;
    }

    const form = event.currentTarget;
    const fields = new FormData(form);
    const type = missionSubmissionTypes.find((value) => value === fields.get("type"));
    if (!type) {
      setFeedback("Choose a valid submission type.");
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

      const photoUrls: string[] = [];
      for (const photo of photos) {
        const extension = photo.name.split(".").pop()?.toLowerCase() ?? "";
        const contentType = imageContentTypes[extension];
        if (!contentType) {
          const cleanupErrors = await removeUploadedObjects(uploaded);
          const cleanupMessage = cleanupErrors.length
            ? ` File cleanup failed: ${cleanupErrors.join("; ")}.`
            : "";
          setFeedback(`Unsupported photo format: ${photo.name}.${cleanupMessage}`);
          return;
        }
        const path = `${profile.id}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("mission-photos").upload(path, photo, {
          contentType,
          upsert: false,
        });
        if (error) {
          const cleanupErrors = await removeUploadedObjects(uploaded);
          const cleanupMessage = cleanupErrors.length
            ? ` Cleanup failed: ${cleanupErrors.join("; ")}.`
            : "";
          setFeedback(`Could not upload ${photo.name}: ${error.message}.${cleanupMessage}`);
          return;
        }
        uploaded.push({ bucket: "mission-photos", path });
        photoUrls.push(supabase.storage.from("mission-photos").getPublicUrl(path).data.publicUrl);
      }

      const { error } = await supabase.from("missions_reports").insert({
        title: String(fields.get("title") ?? "").trim(),
        type,
        location_lga: String(fields.get("location_lga") ?? "").trim(),
        event_date: String(fields.get("event_date") ?? ""),
        summary: String(fields.get("summary") ?? "").trim(),
        body: String(fields.get("body") ?? "").trim(),
        pdf_url: pdfUrl,
        photo_urls: photoUrls,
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
      setPdf(null);
      setPhotos([]);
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
              <span className="upload-help">PDF only. {pdf?.name ?? "No document selected."}</span>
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
                disabled={busy}
                onChange={(event) => {
                  setFeedback("");
                  if (!selectPhotos(event.currentTarget.files)) {
                    event.currentTarget.value = "";
                  }
                }}
              />
              <span className="upload-help">
                WEBP, JPG, JPEG, or PNG only.{" "}
                {photos.length
                  ? photos.map((photo) => photo.name).join(", ")
                  : "No photos selected."}
              </span>
              {photoError && (
                <span className="field-error" id="mission-photos-error" role="alert">
                  {photoError}
                </span>
              )}
            </label>
            <p className="form-note">
              File URLs and your account ID are attached automatically. New submissions start as
              pending.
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
