import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Eyebrow, Icon, PageIntro } from "@/components/outreach/shared";
import { photos } from "@/components/outreach/media";
import { pageHead, programs } from "@/lib/outreach";

export const Route = createFileRoute("/programs")({
  head: () =>
    pageHead(
      "Programs",
      "Explore Binyui's free medical aid, emergency response and community health education programs.",
    ),
  component: ProgramsPage,
});

function ProgramsPage() {
  return (
    <>
      <PageIntro
        eyebrow="OUR PROGRAMS"
        title="Practical care. Meaningful impact."
        description="Three connected ways we support healthier, more resilient communities."
      />
      <section className="section">
        <div className="container program-detail-list">
          {programs.map((program) => (
            <article className="program-detail" key={program.number}>
              <div className="program-detail-image">
                <img
                  src={
                    program.number === "01"
                      ? photos.care
                      : program.number === "02"
                        ? photos.outreach
                        : photos.teamCare
                  }
                  alt="Binyui health workers serving the community"
                  loading="lazy"
                />
                <span className="program-number">{program.number}</span>
              </div>
              <div className="program-detail-content">
                <span className="program-detail-icon">
                  <Icon kind={program.icon} size={24} />
                </span>
                <span className="small-label">PROGRAM {program.number}</span>
                <h2>{program.title}</h2>
                <p>{program.description}</p>
                <Link to="/volunteer" className="text-link">
                  Get involved <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="container inline-cta">
          <div>
            <Eyebrow>HELP US REACH MORE PEOPLE</Eyebrow>
            <h2>Good health grows when we work together.</h2>
          </div>
          <div className="inline-cta-actions">
            <Link to="/volunteer" className="button light-outline">
              Volunteer
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
