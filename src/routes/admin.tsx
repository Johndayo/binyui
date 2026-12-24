import { useEffect, useState } from "react";
import { createFileRoute, Link, Outlet, useLocation, useRouter } from "@tanstack/react-router";
import { Check, LogOut, X } from "lucide-react";

import { AdminAnalytics } from "@/components/outreach/admin-analytics";
import {
  MissionCover,
  MissionReportDialog,
  type MissionReportCardData,
} from "@/components/outreach/mission-report";
import { PageIntro } from "@/components/outreach/shared";
import { StaffGate, useStaffProfile } from "@/components/outreach/staff-gate";
import { TeamManagement } from "@/components/outreach/team-management";
import { VolunteerDirectory } from "@/components/outreach/volunteer-directory";
import { pageHead } from "@/lib/outreach";
import type { MissionSubmission } from "@/lib/missions";
import {
  getMissionDisplayType,
  getMissionTypeLabel,
  parseMissionBody,
  serializeMissionBody,
} from "@/lib/mission-content";
import { supabase, type VolunteerSubmissionRow } from "@/lib/supabase";

type AdminMissionSubmission = MissionSubmission & { created_at: string };
type Period = "weekly" | "monthly";
type AdminTab = "missions" | "volunteers" | "team";

const reviewStatuses: MissionSubmission["status"][] = ["pending", "approved", "rejected", "draft"];
const pageSize = 500;

export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead("Mission review", "Review mission submissions for Binyui Missions & Reports."),
  component: AdminPage,
});

function AdminPage() {
  const location = useLocation();
  const isSubmitRoute = location.pathname.replace(/\/+$/, "") === "/admin/submit";

  return <StaffGate>{isSubmitRoute ? <Outlet /> : <MissionReviewQueue />}</StaffGate>;
}

async function fetchMissions(profileId: string, chairman: boolean) {
  const submissions: AdminMissionSubmission[] = [];
  for (let from = 0; ; from += pageSize) {
    const query = supabase.from("missions_reports").select("*");
    const result = chairman
      ? await query.order("created_at", { ascending: false }).range(from, from + pageSize - 1)
      : await query
          .eq("submitted_by", profileId)
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1);
    if (result.error) throw new Error(result.error.message);
    submissions.push(...result.data);
    if (result.data.length < pageSize) return submissions;
  }
}

async function fetchVolunteers() {
  const volunteers: VolunteerSubmissionRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("volunteer_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    volunteers.push(...data);
    if (data.length < pageSize) return volunteers;
  }
}

function MissionReviewQueue() {
  const profile = useStaffProfile();
  const router = useRouter();
  const [submissions, setSubmissions] = useState<AdminMissionSubmission[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerSubmissionRow[]>([]);
  const [missionsLoading, setMissionsLoading] = useState(true);
  const [volunteersLoading, setVolunteersLoading] = useState(profile.role === "chairman");
  const [missionsError, setMissionsError] = useState("");
  const [volunteersError, setVolunteersError] = useState("");
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});
  const [previewSubmission, setPreviewSubmission] = useState<MissionReportCardData | null>(null);
  const [period, setPeriod] = useState<Period>("weekly");
  const [activeTab, setActiveTab] = useState<AdminTab>("missions");
  const canViewVolunteers = profile.role === "chairman";

  useEffect(() => {
    let active = true;

    setMissionsLoading(true);
    void fetchMissions(profile.id, canViewVolunteers)
      .then((rows) => {
        if (active) setSubmissions(rows);
      })
      .catch((error: unknown) => {
        if (active) {
          setMissionsError(
            `Could not load mission submissions: ${
              error instanceof Error ? error.message : "request failed"
            }`,
          );
        }
      })
      .finally(() => {
        if (active) setMissionsLoading(false);
      });

    if (canViewVolunteers) {
      setVolunteersLoading(true);
      void fetchVolunteers()
        .then((rows) => {
          if (active) setVolunteers(rows);
        })
        .catch((error: unknown) => {
          if (active) {
            setVolunteersError(
              `Could not load volunteer submissions: ${
                error instanceof Error ? error.message : "request failed"
              }`,
            );
          }
        })
        .finally(() => {
          if (active) setVolunteersLoading(false);
        });
    } else {
      setVolunteers([]);
      setVolunteersLoading(false);
      setVolunteersError("");
    }

    return () => {
      active = false;
    };
  }, [profile.id, canViewVolunteers]);

  async function setStatus(id: string, status: "approved" | "rejected", rejectionNote = "") {
    setWorkingId(id);
    setActionMessage("");
    try {
      const currentSubmission = submissions.find((submission) => submission.id === id);
      if (!currentSubmission) {
        setActionMessage("This submission is no longer available. Refresh the page and try again.");
        return;
      }
      const content = parseMissionBody(currentSubmission.body);
      const body = serializeMissionBody(content.body, {
        ...(content.displayType ? { displayType: content.displayType } : {}),
        impactMetrics: content.impactMetrics,
        ...(status === "rejected" && rejectionNote.trim()
          ? { rejectionNote: rejectionNote.trim() }
          : {}),
      });
      const { data, error } = await supabase
        .from("missions_reports")
        .update({
          status,
          published_at: status === "approved" ? new Date().toISOString() : null,
          body,
        })
        .eq("id", id)
        .select("*")
        .single();
      if (error) {
        setActionMessage(
          `Could not ${status === "approved" ? "approve" : "reject"} submission: ${error.message}`,
        );
        return;
      }
      setSubmissions((items) => items.map((item) => (item.id === id ? data : item)));
      setPreviewSubmission((item) => (item?.id === id ? data : item));
      setRejectionNotes((notes) => {
        const nextNotes = { ...notes };
        delete nextNotes[id];
        return nextNotes;
      });
    } catch (error) {
      setActionMessage(
        error instanceof Error
          ? `Could not update submission: ${error.message}`
          : "Could not update submission.",
      );
    } finally {
      setWorkingId(null);
    }
  }

  async function signOut() {
    setActionMessage("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setActionMessage(`Could not sign out: ${error.message}`);
        return;
      }
      await router.navigate({ to: "/login", replace: true });
    } catch (error) {
      setActionMessage(
        error instanceof Error ? `Could not sign out: ${error.message}` : "Could not sign out.",
      );
    }
  }

  return (
    <>
      <PageIntro
        eyebrow={canViewVolunteers ? "CHAIRMAN REVIEW" : "STAFF SUBMISSIONS"}
        title="Mission submissions"
        description={
          canViewVolunteers
            ? "Review submissions and approve reports for public display."
            : "View your submissions and their review status."
        }
      />
      <section className="section container">
        <div className="admin-route-actions">
          <Link className="button outline" to="/admin/submit">
            Submit an update
          </Link>
          <button className="button outline" type="button" onClick={() => void signOut()}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        <AdminAnalytics
          missions={submissions}
          volunteers={volunteers}
          period={period}
          onPeriodChange={setPeriod}
          canViewVolunteers={canViewVolunteers}
          missionsLoading={missionsLoading}
          volunteersLoading={volunteersLoading}
          missionsError={missionsError}
          volunteersError={volunteersError}
        />

        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          <button
            id="missions-tab"
            className={activeTab === "missions" ? "active" : ""}
            type="button"
            role="tab"
            aria-selected={activeTab === "missions"}
            aria-controls="missions-panel"
            onClick={() => setActiveTab("missions")}
          >
            Missions
          </button>
          {canViewVolunteers && (
            <button
              id="volunteers-tab"
              className={activeTab === "volunteers" ? "active" : ""}
              type="button"
              role="tab"
              aria-selected={activeTab === "volunteers"}
              aria-controls="volunteers-panel"
              onClick={() => setActiveTab("volunteers")}
            >
              Volunteers
            </button>
          )}
          {canViewVolunteers && (
            <button
              id="team-tab"
              className={activeTab === "team" ? "active" : ""}
              type="button"
              role="tab"
              aria-selected={activeTab === "team"}
              aria-controls="team-panel"
              onClick={() => setActiveTab("team")}
            >
              Team / Manage Staff
            </button>
          )}
        </div>

        {actionMessage && (
          <p className="form-feedback" role="alert">
            {actionMessage}
          </p>
        )}
        {activeTab === "missions" ? (
          <section id="missions-panel" role="tabpanel" aria-labelledby="missions-tab">
            {missionsLoading ? (
              <p role="status">Loading mission submissions…</p>
            ) : missionsError ? (
              <p className="form-feedback" role="alert">
                {missionsError}
              </p>
            ) : (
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
                              <MissionCover
                                photoUrl={item.photo_urls?.[0]}
                                title={item.title}
                              />
                              <div className="admin-record-heading">
                                <div>
                                  <span className={`status-pill status-${item.status}`}>
                                    {item.status}
                                  </span>
                                  <span className="mission-category">
                                    {getMissionTypeLabel(getMissionDisplayType(item))}
                                  </span>
                                  <h3>{item.title}</h3>
                                </div>
                                <span className="admin-record-date">{item.event_date}</span>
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
                              {parseMissionBody(item.body).rejectionNote && (
                                <p className="mission-rejection-note">
                                  <strong>Revision note:</strong>{" "}
                                  {parseMissionBody(item.body).rejectionNote}
                                </p>
                              )}
                              <div className="review-actions">
                                <button
                                  className="button outline"
                                  type="button"
                                  onClick={() => setPreviewSubmission(item)}
                                >
                                  Preview
                                </button>
                                {item.pdf_url && (
                                  <a
                                    className="button outline"
                                    href={item.pdf_url}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    View PDF
                                  </a>
                                )}
                              </div>
                              {canViewVolunteers && item.status === "pending" && (
                                <div className="review-actions">
                                  <label className="field rejection-note-field">
                                    Optional revision note
                                    <textarea
                                      value={rejectionNotes[item.id] ?? ""}
                                      maxLength={240}
                                      rows={2}
                                      aria-label={`Optional rejection note for ${item.title}`}
                                      onChange={(event) =>
                                        setRejectionNotes((notes) => ({
                                          ...notes,
                                          [item.id]: event.target.value,
                                        }))
                                      }
                                    />
                                    <span className="upload-help">
                                      {(rejectionNotes[item.id] ?? "").length}/240 characters
                                    </span>
                                  </label>
                                  <button
                                    className="button primary"
                                    type="button"
                                    disabled={workingId === item.id}
                                    onClick={() => void setStatus(item.id, "approved")}
                                  >
                                    <Check size={16} /> Approve &amp; Publish
                                  </button>
                                  <button
                                    className="button outline"
                                    type="button"
                                    disabled={workingId === item.id}
                                    onClick={() =>
                                      void setStatus(
                                        item.id,
                                        "rejected",
                                        rejectionNotes[item.id] ?? "",
                                      )
                                    }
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
            )}
          </section>
        ) : activeTab === "volunteers" ? (
          canViewVolunteers && (
            <section id="volunteers-panel" role="tabpanel" aria-labelledby="volunteers-tab">
              <VolunteerDirectory
                volunteers={volunteers}
                loading={volunteersLoading}
                error={volunteersError}
              />
            </section>
          )
        ) : (
          canViewVolunteers && (
            <section id="team-panel" role="tabpanel" aria-labelledby="team-tab">
              <TeamManagement />
            </section>
          )
        )}
      </section>
      {previewSubmission && (
        <MissionReportDialog
          submission={previewSubmission}
          onClose={() => setPreviewSubmission(null)}
        />
      )}
    </>
  );
}
