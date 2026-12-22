import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { OutreachForm } from "@/components/outreach/forms";
import { Eyebrow, PageIntro, SiteLayout } from "@/components/outreach/shared";
import { org, pageHead, whatsapp } from "@/lib/outreach";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact",
      "Contact Binyui Mobile Health Outreach about care, volunteering, donations and partnerships.",
    ),
  component: ContactPage,
});

function ContactPage() {
  return (
    <SiteLayout>
      <PageIntro
        eyebrow="CONTACT US"
        title="Let’s start a conversation."
        description="Questions, ideas, partnerships or a desire to help? Our team would be glad to hear from you."
      />
      <section className="section">
        <div className="container contact-layout">
          <div className="contact-details">
            <Eyebrow>GET IN TOUCH</Eyebrow>
            <h2>We’re here to listen.</h2>
            <a className="contact-method" href={`mailto:${org.email}`}>
              <span>
                <Mail size={20} />
              </span>
              <div>
                <small>Email</small>
                <strong>{org.email}</strong>
              </div>
            </a>
            <a
              className="contact-method"
              href={whatsapp("Hello Binyui, I would like to get in touch.")}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                <MessageCircle size={20} />
              </span>
              <div>
                <small>WhatsApp · Nigeria</small>
                <strong>+234 707 967 7218</strong>
              </div>
            </a>
            <a
              className="contact-method"
              href={whatsapp("Hello Binyui, I would like to get in touch.", true)}
              target="_blank"
              rel="noreferrer"
            >
              <span>
                <Phone size={20} />
              </span>
              <div>
                <small>WhatsApp · Cameroon</small>
                <strong>+237 674 269 027</strong>
              </div>
            </a>
            <div className="contact-method contact-static">
              <span>
                <MapPin size={20} />
              </span>
              <div>
                <small>Location</small>
                <strong>{org.address}</strong>
              </div>
            </div>
            <div className="registration-note">
              <span>SCUML RN: {org.scuml}</span>
              <span>RC: {org.registration}</span>
            </div>
          </div>
          <OutreachForm />
        </div>
      </section>
    </SiteLayout>
  );
}
