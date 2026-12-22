import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake, Stethoscope, Users, BookOpen } from "lucide-react";

import { OutreachForm } from "@/components/outreach/forms";
import { Eyebrow, PageIntro, SiteLayout } from "@/components/outreach/shared";
import { pageHead } from "@/lib/outreach";

export const Route = createFileRoute("/volunteer")({
  head: () =>
    pageHead(
      "Volunteer",
      "Volunteer with Binyui Mobile Health Outreach and help bring compassionate care to communities.",
    ),
  component: VolunteerPage,
});

const roles = [
  {
    icon: Stethoscope,
    title: "Health professionals",
    text: "Support consultations, first aid, health checks and community education.",
  },
  {
    icon: Users,
    title: "Outreach support",
    text: "Help coordinate visits, welcome community members and keep activities running.",
  },
  {
    icon: BookOpen,
    title: "Skills and partners",
    text: "Contribute communications, logistics, training, fundraising or other useful skills.",
  },
];

function VolunteerPage() {
  return (
    <SiteLayout>
      <PageIntro
        eyebrow="VOLUNTEER WITH US"
        title="Bring your skills. Make care possible."
        description="Whether you work in healthcare or want to lend a helping hand, there is a place for you in our community."
      />
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>FIND YOUR ROLE</Eyebrow>
              <h2>Many ways to make a difference.</h2>
            </div>
          </div>
          <div className="role-grid">
            {roles.map(({ icon: RoleIcon, title, text }) => (
              <article className="role-card" key={title}>
                <span className="program-icon">
                  <RoleIcon size={24} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="benefit-strip">
            <HeartHandshake size={24} />
            <p>
              Serve with purpose, learn alongside a compassionate team and help build healthier
              communities.
            </p>
          </div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>HOW TO JOIN</Eyebrow>
              <h2>Three simple steps.</h2>
            </div>
          </div>
          <ol className="join-steps">
            <li>
              <span>01</span>
              <h3>Tell us about yourself</h3>
              <p>Share your location, skills and email in the form below.</p>
            </li>
            <li>
              <span>02</span>
              <h3>Connect with our team</h3>
              <p>We will follow up to learn more and discuss where you can help.</p>
            </li>
            <li>
              <span>03</span>
              <h3>Get ready to serve</h3>
              <p>We will coordinate next steps and upcoming outreach opportunities.</p>
            </li>
          </ol>
        </div>
      </section>
      <section className="section">
        <div className="container form-layout">
          <div className="form-intro">
            <Eyebrow>TAKE THE FIRST STEP</Eyebrow>
            <h2>We’d love to meet you.</h2>
            <p>
              Complete the form and our team will be in touch. You can also send the same details
              directly through WhatsApp.
            </p>
            <Link to="/contact" className="text-link">
              Have a question? Contact us <ArrowRight size={17} />
            </Link>
          </div>
          <OutreachForm volunteer />
        </div>
      </section>
    </SiteLayout>
  );
}
