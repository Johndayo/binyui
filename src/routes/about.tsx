import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake } from "lucide-react";

import { Eyebrow, PageIntro, SiteLayout } from "@/components/outreach/shared";
import { outreachPhotoSlots } from "@/components/outreach/media";
import { pageHead } from "@/lib/outreach";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Us",
      "Learn about Binyui Mobile Health Outreach and our commitment to accessible community healthcare.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <PageIntro
        eyebrow="ABOUT BINYUI"
        title="Healthcare should reach everyone."
        description="We bring practical, compassionate health services closer to people and communities that face barriers to care."
      />
      <section className="section">
        <div className="container story-grid">
          <div className="story-copy">
            <Eyebrow>OUR PURPOSE</Eyebrow>
            <h2>Where hospitals are far, we go to the people.</h2>
            <p>
              Binyui Mobile Health Outreach is a community-centered initiative
              working to make basic healthcare, emergency support and health
              education more accessible. We meet people where they are, listen to
              what communities need and work alongside local partners.
            </p>
            <p>
              Our work is grounded in dignity, compassion and the belief that
              timely care and useful health knowledge should not depend on how far
              someone lives from a hospital.
            </p>
            <Link to="/programs" className="button primary">
              Explore our programs <ArrowRight size={17} />
            </Link>
          </div>
          <div className="story-highlight">
            <HeartHandshake size={36} />
            <h3>Care is stronger when it is rooted in community.</h3>
            <p>
              We work to connect people with care, practical information and
              support that can make a lasting difference.
            </p>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>IN THE COMMUNITY</Eyebrow>
              <h2>Outreach, one community at a time.</h2>
            </div>
            <p className="section-side-note">
              Replaceable image slots for outreach photography.
            </p>
          </div>
          <div className="photo-grid">
            {outreachPhotoSlots.map((slot) =>
              slot.src ? (
                <figure className="photo-slot" key={slot.label}>
                  <img src={slot.src} alt={slot.alt} loading="lazy" />
                </figure>
              ) : (
                <figure className="photo-slot photo-placeholder" key={slot.label}>
                  <span>{slot.label}</span>
                </figure>
              ),
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
