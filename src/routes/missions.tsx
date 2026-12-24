import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, FileText } from "lucide-react";

import { Eyebrow, Icon, PageIntro } from "@/components/outreach/shared";
import { photos } from "@/components/outreach/media";
import { pageHead, programs } from "@/lib/outreach";
import type { MissionSubmission } from "@/lib/missions";
import { supabase } from "@/lib/supabase";

type PublicMissionSubmission = Omit<MissionSubmission, "submitted_by">;

export const Route = createFileRoute("/missions")({
  head: () =>
    pageHead(
      "Missions & Reports",
      "Explore Binyui's community health mission, the Calabar South Pilot, and program reports.",
    ),
  component: MissionsPage,
});

function MissionsPage() {
  const [submissions, setSubmissions] = useState<PublicMissionSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadApprovedSubmissions() {
      try {
        const { data, error: queryError } = await supabase
          .from("missions_reports")
          .select(
            "id,title,type,location_lga,event_date,summary,body,pdf_url,photo_urls,status,published_at",
          )
          .eq("status", "approved")
          .order("published_at", { ascending: false });
        if (!active) return;
        if (queryError) {
          setError(`Reports could not be loaded: ${queryError.message}`);
          return;
        }
        setSubmissions(data);
      } catch (queryError) {
        if (active) {
          setError(
            `Reports could not be loaded: ${
              queryError instanceof Error ? queryError.message : "request failed"
            }`,
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadApprovedSubmissions();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageIntro
        eyebrow="OUR WORK IN COMMUNITY"
        title="Missions & Reports"
        description="A closer look at Binyui’s community health work and the programs that guide it."
      />
      <section className="section container">
        <div className="mission-overview-grid">
          {loading ? (
            <p role="status">Loading approved reports…</p>
          ) : error ? (
            <p className="form-feedback" role="alert">
              {error}
            </p>
          ) : submissions.length ? (
            submissions.map((submission) => (
              <article className="report-card" key={submission.id}>
                <span className="report-card-icon">
                  <FileText size={26} aria-hidden="true" />
                </span>
                <div>
                  <span className="report-status">{submission.type.replaceAll("_", " ")}</span>
                  <h2>{submission.title}</h2>
                  <span className="report-location">
                    {submission.location_lga} · {submission.event_date}
                  </span>
                  <p>{submission.summary}</p>
                  <p>{submission.body}</p>
                  {submission.pdf_url && (
                    <a
                      className="button light-outline"
                      href={submission.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View report PDF
                    </a>
                  )}
                  {submission.photo_urls.length > 0 && (
                    <div className="mission-gallery">
                      {submission.photo_urls.map((photoUrl, index) => (
                        <img
                          src={photoUrl}
                          alt={`${submission.title}, photo ${index + 1}`}
                          key={photoUrl}
                          loading="lazy"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))
          ) : (
            <article className="report-card">
              <span className="report-card-icon">
                <FileText size={26} aria-hidden="true" />
              </span>
              <div>
                <span className="report-status">Report pending upload</span>
                <h2>Freedom 250 Report</h2>
                <p>
                  The report will be available here when its PDF is added to the Binyui website.
                </p>
              </div>
            </article>
          )}
          <article className="mission-summary">
            <Eyebrow>CALABAR SOUTH PILOT</Eyebrow>
            <h2>Community health support, closer to home.</h2>
            <p>
              The pilot focuses on bringing Binyui’s existing programs closer to communities in
              Calabar South: free medical aid, emergency response, and practical health education.
            </p>
            <ul className="mission-program-list">
              {programs.map((program) => (
                <li key={program.number}>
                  <Icon kind={program.icon} size={19} />
                  <span>{program.title}</span>
                </li>
              ))}
            </ul>
            <Link to="/programs" className="text-link">
              Explore our programs <ArrowRight size={17} />
            </Link>
          </article>
        </div>
      </section>
      <section className="section soft-band">
        <div className="container">
          <Eyebrow>CARE IN THE COMMUNITY</Eyebrow>
          <h2>People at the heart of every outreach.</h2>
          <div className="mission-gallery">
            <figure>
              <img
                src={photos.care}
                alt="A Binyui health worker checking a community member’s blood pressure"
                loading="lazy"
              />
              <figcaption>Health checks and medical aid</figcaption>
            </figure>
            <figure>
              <img
                src={photos.outreach}
                alt="Binyui volunteers supporting a community health outreach"
                loading="lazy"
              />
              <figcaption>Community-based care</figcaption>
            </figure>
            <figure>
              <img
                src={photos.group}
                alt="Community members and Binyui volunteers gathered at an outreach"
                loading="lazy"
              />
              <figcaption>Working alongside local communities</figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
