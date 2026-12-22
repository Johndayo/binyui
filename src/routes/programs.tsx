import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Eyebrow, Icon, PageIntro, SiteLayout } from "@/components/outreach/shared";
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
    <SiteLayout>
      <PageIntro
        eyebrow="OUR PROGRAMS"
        title="Practical care. Meaningful impact."
        description="Three connected ways we support healthier, more resilient communities."
      />
      <section className="section">
        <div className="container program-detail-list">
          {programs.map((program) => (
            <article className="program-detail" key={program.number}>
              <span className="program-number">{program.number}</span>
              <div className="program-detail-icon">
                <Icon kind={program.icon} size={28} />
              </div>
              <div>
                <span className="small-label">PROGRAM {program.number}</span>
                <h2>{program.fullTitle}</h2>
                <p>{program.description}</p>
              </div>
              <Link to="/volunteer" className="text-link">
                Get involved <ArrowRight size={17} />
              </Link>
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
            <Link to="/donate" className="button donate">
              Donate Now <ArrowRight size={17} />
            </Link>
            <Link to="/volunteer" className="button secondary-button">
              Volunteer
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
