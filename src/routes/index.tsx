import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Heart, HeartHandshake, MoveRight } from "lucide-react";

import { Eyebrow, Icon, SiteLayout } from "@/components/outreach/shared";
import { photos } from "@/components/outreach/media";
import { pageHead, programs } from "@/lib/outreach";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Home",
      "Community-centered mobile health outreach bringing care, training and emergency response to Cross River State.",
    ),
  component: HomePage,
});

const faqs = [
  {
    question: "Who can receive care through Binyui?",
    answer:
      "Our outreach serves underserved communities, including children, women, older people and families with limited access to healthcare.",
  },
  {
    question: "Where do your outreach programs take place?",
    answer:
      "We are based in Cross River State, Nigeria, and bring mobile health services directly to communities that need them.",
  },
  {
    question: "How can I support the work?",
    answer:
      "You can donate, volunteer your time or skills, or partner with us. Every contribution helps bring practical care closer to home.",
  },
];

function HomePage() {
  return (
    <SiteLayout closing>
      <section className="hero">
        <div className="hero-image" style={{ backgroundImage: `url("${photos.care}")` }} />
        <div className="hero-scrim" />
        <div className="container hero-content">
          <Eyebrow>CARE THAT MEETS YOU WHERE YOU ARE</Eyebrow>
          <h1>Where hospitals are far, we go to the people.</h1>
          <p>
            Bringing compassionate healthcare, emergency support and practical
            health education to underserved communities.
          </p>
          <div className="hero-actions">
            <Link to="/programs" className="button light-button">
              Explore our programs <ArrowRight size={17} />
            </Link>
            <Link to="/donate" className="button donate">
              <Heart size={16} /> Donate Now
            </Link>
          </div>
          <span className="hero-location">Cross River State, Nigeria</span>
        </div>
      </section>

      <section className="stats-section" aria-label="Our impact">
        <div className="container stats-grid">
          {[
            ["2,000+", "People reached"],
            ["3", "Core programs"],
            ["Cross River", "Rooted in community"],
            ["10,000", "Lives we aim to reach"],
          ].map(([value, label]) => (
            <div className="stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section partnership-section">
        <div className="container partnership-card">
          <div className="partnership-mark" aria-hidden="true">
            <HeartHandshake size={34} />
          </div>
          <div>
            <span className="small-label">PARTNERSHIP CALL</span>
            <h2>YALI Beyond the Pitch 2026</h2>
            <p>
              We are seeking partners who believe in taking health and opportunity
              beyond the sidelines and into the communities that need them.
            </p>
          </div>
          <Link to="/contact" className="text-link">
            Partner with us <MoveRight size={17} />
          </Link>
        </div>
      </section>

      <section className="section section-tint" id="programs">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>WHAT WE DO</Eyebrow>
              <h2>Care with purpose, delivered close to home.</h2>
            </div>
            <Link to="/programs" className="text-link">
              See all programs <ArrowRight size={17} />
            </Link>
          </div>
          <div className="program-grid">
            {programs.map((program) => (
              <article className="program-card" key={program.number}>
                <span className="program-number">{program.number}</span>
                <div className="program-icon">
                  <Icon kind={program.icon} size={25} />
                </div>
                <h3>{program.title}</h3>
                <p>{program.description}</p>
                <Link to="/programs" className="text-link">
                  Learn more <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container faq-layout">
          <div className="faq-intro">
            <Eyebrow>GOOD TO KNOW</Eyebrow>
            <h2>Questions about our work?</h2>
            <p>Here are a few ways we bring care and support to our communities.</p>
            <Link to="/contact" className="text-link">
              Ask us a question <ArrowRight size={17} />
            </Link>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
