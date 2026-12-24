import { useState } from "react";
import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Check, X } from "lucide-react";

import { PageIntro } from "@/components/outreach/shared";
import { pageHead } from "@/lib/outreach";
import type { MissionSubmission } from "@/lib/missions";

type ReviewStatus = Extract<MissionSubmission["status"], "pending" | "approved" | "rejected">;

const previewSubmissions: MissionSubmission[] = [
  {
    id: "preview-pending",
    title: "Sample report (preview)",
    type: "mission_report",
    location_lga: "Calabar South",
    event_date: "2026-01-01",
    summary: "Illustrative pending submission for reviewing the interface.",
    body: "This is placeholder content for the admin UI preview, not a real report.",
    pdf_url: null,
    photo_urls: [],
    submitted_by: "Preview staff member",
    status: "pending",
    published_at: null,
  },
  {
    id: "preview-approved",
    title: "Sample approved update (preview)",
    type: "field_update",
    location_lga: "Calabar South",
    event_date: "2026-01-01",
    summary: "Illustrative approved submission for reviewing the interface.",
    body: "This is placeholder content for the admin UI preview, not a real report.",
    pdf_url: null,
    photo_urls: [],
    submitted_by: "Preview staff member",
    status: "approved",
    published_at: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "preview-rejected",
    title: "Sample rejected update (preview)",
    type: "fundraiser",
    location_lga: "Calabar South",
    event_date: "2026-01-01",
    summary: "Illustrative rejected submission for reviewing the interface.",
    body: "This is placeholder content for the admin UI preview, not a real report.",
    pdf_url: null,
    photo_urls: [],
    submitted_by: "Preview staff member",
    status: "rejected",
    published_at: null,
  },
];

const reviewStatuses: ReviewStatus[] = ["pending", "approved", "rejected"];

export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead("Mission review", "Review mission submissions for Binyui Missions & Reports."),
  component: AdminPage,
});

function AdminPage() {
  const location = useLocation();
  const [submissions, setSubmissions] = useState(previewSubmissions);

  if (location.pathname.replace(/\/+$/, "") === "/admin/submit") {
    return <Outlet />;
  }

  function setStatus(id: string, status: "approved" | "rejected") {
    setSubmissions((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              published_at: status === "approved" ? new Date().toISOString() : null,
            }
          : item,
      ),
    );
  }

  return (
    <>
      <PageIntro
        eyebrow="CHAIRMAN REVIEW"
        title="Mission submissions"
        description="Review the submission queue and approve reports for public display."
      />
      <section className="section container">
        <p className="admin-notice" role="note">
          UI scaffold only: these illustrative records and review decisions are not saved. This page
          is not protected by authentication.
        </p>
        <div className="review-actions admin-route-actions">
          <Link className="button primary" to="/admin/submit">
            Submit an update
          </Link>
          <Link className="button outline" to="/login">
            Staff sign-in
          </Link>
        </div>
        <div className="admin-status-grid">
          {reviewStatuses.map((status) => {
            const items = submissions.filter((item) => item.status === status);
            return (
              <section className="admin-status-section" key={status}>
                <h2>
                  {status} <span>{items.length}</span>
                </h2>
                {items.length ? (
                  <div className="admin-record-list">
                    {items.map((item) => (
                      <article className="admin-record" key={item.id}>
                        <div className="admin-record-heading">
                          <div>
                            <span className={`status-pill status-${item.status}`}>
                              {item.status}
                            </span>
                            <h3>{item.title}</h3>
                          </div>
                          <span className="admin-record-type">
                            {item.type.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p>{item.summary}</p>
                        <dl>
                          <div>
                            <dt>Location</dt>
                            <dd>{item.location_lga}</dd>
                          </div>
                          <div>
                            <dt>Event date</dt>
                            <dd>{item.event_date}</dd>
                          </div>
                          <div>
                            <dt>Submitted by</dt>
                            <dd>{item.submitted_by}</dd>
                          </div>
                        </dl>
                        {item.status === "pending" && (
                          <div className="review-actions">
                            <button
                              className="button primary"
                              type="button"
                              onClick={() => setStatus(item.id, "approved")}
                            >
                              <Check size={16} /> Approve
                            </button>
                            <button
                              className="button outline"
                              type="button"
                              onClick={() => setStatus(item.id, "rejected")}
                            >
                              <X size={16} /> Reject
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="admin-empty">No {status} submissions.</p>
                )}
              </section>
            );
          })}
        </div>
      </section>
      <Outlet />
    </>
  );
}
