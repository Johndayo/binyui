import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

import type { MissionSubmission } from "@/lib/missions";
import { getMissionDisplayType, getMissionTypeLabel, parseMissionBody } from "@/lib/mission-content";

export type MissionReportCardData = Pick<
  MissionSubmission,
  "id" | "title" | "type" | "location_lga" | "event_date" | "summary" | "body" | "pdf_url" | "photo_urls"
>;

function formatMissionDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(date);
}

export function MissionCover({
  photoUrl,
  title,
}: {
  photoUrl: string | null | undefined;
  title: string;
}) {
  return (
    <div className="mission-cover">
      {photoUrl ? (
        <img src={photoUrl} alt={`${title} cover`} loading="lazy" />
      ) : (
        <div className="mission-cover-fallback">
          <img src="/emblem.webp" alt="" />
          <span>Binyui Mobile Health Outreach</span>
        </div>
      )}
    </div>
  );
}

function MissionCardContent({
  submission,
  titleId,
}: {
  submission: MissionReportCardData;
  titleId?: string;
}) {
  const type = getMissionDisplayType(submission);
  return (
    <>
      <MissionCover photoUrl={submission.photo_urls?.[0]} title={submission.title} />
      <div className="mission-card-content">
        <span className="mission-category">{getMissionTypeLabel(type)}</span>
        <h2 id={titleId}>{submission.title}</h2>
        <p className="mission-card-meta">
          <time dateTime={submission.event_date}>{formatMissionDate(submission.event_date)}</time>
          <span aria-hidden="true">·</span>
          <span>{submission.location_lga}</span>
        </p>
        <p className="mission-card-summary">{submission.summary}</p>
      </div>
    </>
  );
}

export function MissionReportCard({
  submission,
  onReadMore,
}: {
  submission: MissionReportCardData;
  onReadMore: () => void;
}) {
  return (
    <article className="mission-report-card">
      <button
        className="mission-report-card-preview"
        type="button"
        onClick={onReadMore}
        aria-label={`Read full report: ${submission.title}`}
      >
        <MissionCardContent submission={submission} />
      </button>
      <div className="mission-report-card-actions">
        <button className="button outline" type="button" onClick={onReadMore}>
          Read More
        </button>
        {submission.pdf_url && (
          <a
            className="button primary"
            href={submission.pdf_url}
            target="_blank"
            rel="noreferrer"
          >
            Download PDF
          </a>
        )}
      </div>
    </article>
  );
}

export function MissionReportDialog({
  submission,
  onClose,
}: {
  submission: MissionReportCardData;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const content = parseMissionBody(submission.body);
  const additionalPhotos = (submission.photo_urls ?? []).slice(1);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="mission-report-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mission-report-dialog-content">
        <button
          className="mission-dialog-close"
          type="button"
          aria-label="Close report preview"
          onClick={onClose}
        >
          <X size={19} />
        </button>
        <article className="mission-report-dialog-card">
          <MissionCardContent submission={submission} titleId={titleId} />
          <div className="mission-report-detail">
            {content.impactMetrics.length > 0 && (
              <ul className="mission-impact-metrics" aria-label="Impact metrics">
                {content.impactMetrics.map((metric) => (
                  <li key={`${metric.label}:${metric.value}`}>
                    <strong>{metric.value}</strong>
                    <span>{metric.label}</span>
                  </li>
                ))}
              </ul>
            )}
            <h3>Full report</h3>
            <p className="mission-report-body">
              {content.body || "No additional report details were provided."}
            </p>
            {additionalPhotos.length > 0 && (
              <div className="mission-detail-photos">
                {additionalPhotos.map((photoUrl, index) => (
                  <img
                    src={photoUrl}
                    alt={`${submission.title}, additional photo ${index + 1}`}
                    key={photoUrl}
                    loading="lazy"
                  />
                ))}
              </div>
            )}
            {submission.pdf_url && (
              <a
                className="button primary"
                href={submission.pdf_url}
                target="_blank"
                rel="noreferrer"
              >
                Download PDF report
              </a>
            )}
          </div>
        </article>
      </div>
    </dialog>
  );
}
