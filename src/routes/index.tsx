import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, ArrowRight, Check, Quote, Plus } from "lucide-react";
import { Arrow, ClosingCTA, Eyebrow, Icon } from "@/components/outreach/shared";
import { photos } from "@/components/outreach/media";
import { pageHead, programs } from "@/lib/outreach";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Care beyond the hospital",
      "Free medical care, emergency response and health education for communities in Cross River State and beyond.",
    ),
  component: Home,
});
function Home() {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <Eyebrow>CARE WITHOUT BOUNDARIES</Eyebrow>
          <h1>
            Where hospitals
            <br />
            are far, <em>we go</em>
            <br />
            <em>to the people.</em>
          </h1>
          <p>
            Free medical care. Rapid emergency response.
            <br className="desktop-break" /> Health education. Bringing hope and healing to
            <br className="desktop-break" /> communities that need it most.
          </p>
          <div className="hero-actions">
            <Link to="/volunteer" className="button outline">
              Volunteer With Us <Arrow />
            </Link>
            <Link to="/donate" className="button primary">
              Donate to Save a Life <Arrow />
            </Link>
          </div>
          <div className="hero-proof">
            <span className="proof-icon">
              <Check size={14} />
            </span>{" "}
            Community-led. Compassion-driven. <span className="proof-dot">•</span> Based in Cross
            River, Nigeria
          </div>
        </div>
        <div className="hero-photo">
          <img
            src={photos.care}
            alt="A Binyui health worker checking a community member’s blood pressure"
            width="1024"
            height="768"
            fetchPriority="high"
          />
          <div className="photo-tag">
            <span className="live-dot" /> ON THE GROUND. MAKING A DIFFERENCE.
          </div>
          <div className="photo-caption">
            <Heart size={20} />
            <div>
              <strong>Care that comes to you.</strong>
              <span>Real people. Real communities. Real impact.</span>
            </div>
          </div>
          <span className="photo-corner">CROSS RIVER STATE, NIGERIA</span>
        </div>
      </section>
      <section className="metrics" id="impact">
        <div className="container metrics-grid">
          {[
            ["2,000+", "People reached"],
            ["3", "Core programs"],
            ["Cross River", "Our home base, Nigeria"],
            ["10,000", "Next lives to reach"],
          ].map(([number, text]) => (
            <div key={number}>
              <strong>{number}</strong>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="section container about-snapshot">
        <div className="about-photo">
          <img
            src={photos.group}
            alt="Binyui outreach team at the Beyond the Pitch event"
            width="1024"
            height="768"
            loading="lazy"
          />
          <div className="image-note">
            <HeartHandshakeMark />
            <span>
              Small acts of care.
              <br />
              <strong>Life-changing impact.</strong>
            </span>
          </div>
        </div>
        <div className="about-copy">
          <Eyebrow>THE HEART BEHIND THE MISSION</Eyebrow>
          <h2>
            Healthcare shouldn’t
            <br />
            depend on <span className="blue-text">where you live.</span>
          </h2>
          <p>
            For too many families, the distance to a hospital is the distance between hope and
            helplessness. We’re here to change that.
          </p>
          <p>
            Binyui Mobile Health Outreach brings medical care directly to underserved
            communities—reaching people with compassion, dignity and the support they deserve.
          </p>
          <blockquote>
            <Quote size={22} />
            <span>“A world where no one dies because they are poor or far from a hospital.”</span>
          </blockquote>
          <Link to="/about" className="text-link">
            Meet Binyui <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <section className="container partnership">
        <div className="partnership-symbol">
          <ShieldIcon />
        </div>
        <div>
          <span className="small-label">TRUSTED IN THE COMMUNITY</span>
          <h3>Proud to serve. Stronger together.</h3>
          <p>
            Official medical support partner for{" "}
            <strong>YALI Network Cross River State Hub — Beyond the Pitch 2026</strong>, in
            partnership with the U.S. Consulate General Lagos.
          </p>
        </div>
        <Link to="/about" className="partnership-link" aria-label="Read about our partnership">
          <Arrow />
        </Link>
      </section>
      <section className="section programs-section" id="programs">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>WHAT WE DO</Eyebrow>
              <h2>
                Three ways we show up.
                <br />
                One purpose: <span className="blue-text">saving lives.</span>
              </h2>
            </div>
            <p>
              From everyday care to urgent moments,
              <br />
              we meet communities where they are.
            </p>
          </div>
          <div className="program-grid">
            {programs.map((p, i) => (
              <article className="program-card" key={p.number}>
                <div className="program-image">
                  <img
                    src={i === 0 ? photos.care : i === 1 ? photos.outreach : photos.teamCare}
                    alt="Binyui health workers serving the community"
                    width="1008"
                    height="756"
                    loading="lazy"
                  />
                  <span>{p.number}</span>
                </div>
                <div className="program-body">
                  <span className="icon-box">
                    <Icon kind={p.icon} size={21} />
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <Link to="/about" className="text-link">
                    Learn more <Arrow />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container moments">
        <div>
          <Eyebrow>PEOPLE AT THE HEART OF IT ALL</Eyebrow>
          <h2>
            Not just outreach.
            <br />
            <span className="blue-text">A community of care.</span>
          </h2>
        </div>
        <div className="moments-grid">
          {[photos.outreach, photos.portrait, photos.teamCare].map((src, i) => (
            <img
              src={src}
              alt={`Community care during a Binyui outreach, moment ${i + 1}`}
              key={src}
              width="1008"
              height="756"
              loading="lazy"
            />
          ))}
        </div>
      </section>
      <section className="faq-section">
        <div className="container faq-layout">
          <div>
            <Eyebrow>A FEW THINGS YOU MIGHT ASK</Eyebrow>
            <h2>
              Good questions.
              <br />
              Honest answers.
            </h2>
            <p>Want to know more about joining or supporting our work?</p>
            <Link to="/contact" className="text-link">
              Let’s talk <Arrow />
            </Link>
          </div>
          <div className="faq-list">
            {[
              [
                "Who can volunteer?",
                "You don’t need to be a doctor. Health workers, first aid responders, community mobilizers, media volunteers and drivers are welcome, along with students, NYSC members and professionals.",
              ],
              [
                "How are donations used?",
                "Your support helps provide free medication and treatment, emergency response fuel, first aid supplies and volunteer training.",
              ],
              [
                "How can I donate?",
                "Contact our team on WhatsApp for bank-transfer instructions. Paystack and international Card / PayPal donations are coming soon.",
              ],
              [
                "Can I donate medical supplies?",
                "Yes. We welcome enquiries about medical supplies, equipment and ambulance support. Please contact our team to discuss what you can provide.",
              ],
              [
                "Where do you work?",
                "We are based in Cross River State, Nigeria, with a vision to reach underserved communities worldwide.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={18} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
function HeartHandshakeMark() {
  return <Heart size={32} strokeWidth={1.4} />;
}
function ShieldIcon() {
  return <Icon kind="emergency" size={30} />;
}
