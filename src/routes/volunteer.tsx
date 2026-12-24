import { createFileRoute } from "@tanstack/react-router";
import { Check, Stethoscope, ShieldPlus, Users, Camera, Truck, GraduationCap } from "lucide-react";
import { Eyebrow, PageIntro } from "@/components/outreach/shared";
import { OutreachForm } from "@/components/outreach/forms";
import { photos } from "@/components/outreach/media";
import { pageHead } from "@/lib/outreach";
export const Route = createFileRoute("/volunteer")({
  head: () =>
    pageHead(
      "Volunteer With Binyui",
      "Give your skills and time to help communities access healthcare. Join Binyui as a volunteer.",
    ),
  component: Volunteer,
});
function Volunteer() {
  const roles = [
    {
      title: "Doctors, nurses & health workers",
      icon: Stethoscope,
      text: "Bring your clinical skills where they can make a lasting difference.",
    },
    {
      title: "First aid responders",
      icon: ShieldPlus,
      text: "Help deliver timely care and support in urgent moments.",
    },
    {
      title: "Mobilizers & sensitization trainers",
      icon: Users,
      text: "Connect with communities and share life-saving knowledge.",
    },
    {
      title: "Media & storytelling volunteers",
      icon: Camera,
      text: "Photographers, writers and social media volunteers: help tell our story.",
    },
    {
      title: "Drivers & logistics support",
      icon: Truck,
      text: "Keep people, supplies and our mission moving.",
    },
    {
      title: "Students, NYSC & professionals",
      icon: GraduationCap,
      text: "A heart to serve is a great place to start. There is room for you.",
    },
  ];
  return (
    <>
      <PageIntro
        eyebrow="YOUR TIME CAN CHANGE A LIFE"
        title="Volunteer with Binyui."
        description="You don’t need to be a doctor to save a life. You just need a heart to serve."
      />
      <section className="section container">
        <div className="section-heading">
          <div>
            <Eyebrow>THERE’S A PLACE FOR YOU</Eyebrow>
            <h2>
              Different skills.
              <br />
              <span className="blue-text">Shared compassion.</span>
            </h2>
          </div>
          <p>
            Join a community bringing care closer
            <br />
            to people in Nigeria and beyond.
          </p>
        </div>
        <div className="roles-grid">
          {roles.map((r) => (
            <article key={r.title}>
              <span className="icon-box">
                <r.icon size={27} />
              </span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="soft-band section">
        <div className="container about-snapshot">
          <div className="about-photo">
            <img
              src={photos.teamCare}
              width="1008"
              height="756"
              loading="lazy"
              alt="Binyui volunteers helping community members"
            />
          </div>
          <div>
            <Eyebrow>GIVE YOUR TIME. GROW YOUR IMPACT.</Eyebrow>
            <h2>
              More than volunteering.
              <br />A family saving lives.
            </h2>
            <ul className="benefit-list">
              {[
                "Take part in free medical outreaches",
                "Learn first aid and emergency response skills",
                "Receive a certificate of service",
                "Join a caring community in Nigeria and beyond",
              ].map((t) => (
                <li key={t}>
                  <Check size={18} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section container">
        <Eyebrow>HOW TO JOIN</Eyebrow>
        <h2>A simple start. A meaningful journey.</h2>
        <div className="steps-grid">
          {[
            ["01", "Reach out on WhatsApp", "Tell us who you are and how you’d like to help."],
            ["02", "Our team contacts you", "We’ll connect with you about getting involved."],
            [
              "03",
              "Join the next outreach",
              "Bring your skills, your compassion and your heart to serve.",
            ],
          ].map(([n, t, d]) => (
            <article key={n}>
              <span className="large-number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="form-section section">
        <div className="container form-layout">
          <div>
            <Eyebrow>LET’S START WITH YOU</Eyebrow>
            <h2>
              Your next chapter
              <br />
              could change a life.
            </h2>
            <p>
              Apply below or send your details on WhatsApp. Whether you’re a seasoned professional
              or taking your first step, you’re welcome here.
            </p>
            <img
              className="form-photo"
              src={photos.portrait}
              width="768"
              height="1024"
              loading="lazy"
              alt="A Binyui volunteer providing a community health check"
            />
          </div>
          <OutreachForm volunteer />
        </div>
      </section>
    </>
  );
}
