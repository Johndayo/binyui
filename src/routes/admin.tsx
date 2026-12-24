import { useEffect, useState } from "react";
import { createFileRoute, Link, Outlet, useLocation, useRouter } from "@tanstack/react-router";
import { Check, LogOut, X } from "lucide-react";

import { PageIntro } from "@/components/outreach/shared";
import { StaffGate, useStaffProfile } from "@/components/outreach/staff-gate";
import { pageHead } from "@/lib/outreach";
import type { MissionSubmission } from "@/lib/missions";
import { supabase } from "@/lib/supabase";

const reviewStatuses: MissionSubmission["status"][] = [
  "pending",
  "approved",
  "rejected",
  "draft",
];

export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead("Mission review", "Review mission submissions for Binyui Missions & Reports."),
  component: AdminPage,
});

function AdminPage() {
  const location = useLocation();
  const isSubmitRoute = location.pathname.replace(/\/+$/, "") === "/admin/submit";

  return (
    <StaffGate>
      {isSubmitRoute ? <Outlet /> : <MissionReviewQueue />}
    </StaffGate>
  );
}

function MissionReviewQueue() {
  const profile = useStaffProfile();
  const router = useRouter();
  const [submissions, setSubmissions] = useState<MissionSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSubmissions() {
      setLoading(true);
      setMessage("");
      try {
        const result =
          profile.role === "chairman"
            ? await supabase
                .from("missions_reports")
                .select("*")
                .order("created_at", { ascending: false })
            : await supabase
                .from("missions_reports")
                .select("*")
                .eq("submitted_by", profile.id)
                .order("created_at", { ascending: false });
        if (!active) return;
        if (result.error) {
          setMessage(`Could not load mission submissions: ${result.error.message}`);
        } else {
          setSubmissions(result.data);
        }
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error
              ? `Could not load mission submissions: ${error.message}`
              : "Could not load mission submissions.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSubmissions();
    return () => {
      active = false;
    };
  }, [profile.id, profile.role]);

  async function setStatus(id: string, status: "approved" | "rejected") {
    setWorkingId(id);
    setMessage("");
    try {
      const { data, error } = await supabase
        .from("missions_reports")
        .update({
          status,
          published_at: status === "approved" ? new Date().toISOString() : null,
        })
        .eq("id", id)
        .select("*")
        .single();
      if (error) {
        setMessage(`Could not ${status === "approved" ? "approve" : "reject"} submission: ${error.message}`);
        return;
      }
      setSubmissions((items) => items.map((item) => (item.id === id ? data : item)));
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Could not update submission: ${error.message}`
          : "Could not update submission.",
      );
    } finally {
      setWorkingId(null);
    }
  }

  async function signOut() {
    setMessage("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setMessage(`Could not sign out: ${error.message}`);
        return;
      }
      await router.navigate({ to: "/login", replace: true });
    } catch (error) {
      setMessage(
        error instanceof Error ? `Could not sign out: ${error.message}` : "Could not sign out.",
      );
    }
  }

  return (
    <>
      <PageIntro
        eyebrow={profile.role === "chairman" ? "CHAIRMAN REVIEW" : "STAFF SUBMISSIONS"}
        title="Mission submissions"
        description={
          profile.role === "chairman"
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
        {message && (
          <p className="form-feedback" role="alert">
            {message}
          </p>
        )}
        {loading ? (
          <p role="status">Loading mission submissions…</p>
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
                          <p className="admin-record-body">{item.body}</p>
                          {item.pdf_url && (
                            <a href={item.pdf_url} target="_blank" rel="noreferrer">
                              View attached PDF
                            </a>
                          )}
                          {item.photo_urls.length > 0 && (
                            <div className="mission-gallery">
                              {item.photo_urls.map((photoUrl) => (
                                <img src={photoUrl} alt="" key={photoUrl} loading="lazy" />
                              ))}
                            </div>
                          )}
                          {profile.role === "chairman" && item.status === "pending" && (
                            <div className="review-actions">
                              <button
                                className="button primary"
                                type="button"
                                disabled={workingId === item.id}
                                onClick={() => void setStatus(item.id, "approved")}
                              >
                                <Check size={16} /> Approve
                              </button>
                              <button
                                className="button outline"
                                type="button"
                                disabled={workingId === item.id}
                                onClick={() => void setStatus(item.id, "rejected")}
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
    </>
  );
}
