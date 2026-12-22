import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Check, Heart, MessageCircle } from "lucide-react";

import { Eyebrow, PageIntro, SiteLayout } from "@/components/outreach/shared";
import { org, pageHead, tiers, whatsapp } from "@/lib/outreach";

export const Route = createFileRoute("/donate")({
  head: () =>
    pageHead(
      "Donate",
      "Support mobile health outreach with a donation to Binyui Mobile Health Outreach.",
    ),
  component: DonatePage,
});

function DonatePage() {
  const [selected, setSelected] = useState(tiers[1].amount);

  return (
    <SiteLayout>
      <PageIntro
        eyebrow="GIVE THE GIFT OF CARE"
        title="Your support brings care closer."
        description="Every contribution helps provide essential care, emergency support and practical health education."
      />
      <section className="section">
        <div className="container donate-layout">
          <div>
            <div className="section-heading compact-heading">
              <div>
                <Eyebrow>CHOOSE YOUR IMPACT</Eyebrow>
                <h2>Every gift makes a difference.</h2>
              </div>
            </div>
            <div className="tier-grid">
              {tiers.map((tier) => (
                <button
                  className={`tier-card ${selected === tier.amount ? "tier-selected" : ""}`}
                  key={tier.amount}
                  onClick={() => setSelected(tier.amount)}
                  type="button"
                  aria-pressed={selected === tier.amount}
                >
                  {tier.amount === "₦50,000" && (
                    <span className="featured-badge">FEATURED</span>
                  )}
                  <span className="tier-amount">{tier.amount}</span>
                  <span className="tier-description">{tier.description}</span>
                  {selected === tier.amount && <Check className="tier-check" size={18} />}
                </button>
              ))}
            </div>
            <p className="form-note">
              Donations are currently arranged directly with our team.
            </p>
          </div>
          <aside className="donate-panel">
            <span className="small-label">YOUR SELECTED GIFT</span>
            <strong className="selected-amount">{selected}</strong>
            <p>
              Thank you for standing with communities that need accessible care.
              Contact our team to arrange your contribution.
            </p>
            <div className="coming-soon-option">
              <span>Paystack</span>
              <span>Coming Soon</span>
            </div>
            <div className="coming-soon-option">
              <span>Card / PayPal</span>
              <span>Coming Soon</span>
            </div>
            <a
              className="button whatsapp-button"
              href={whatsapp(
                `Hello Binyui, I would like to donate ${selected}. Please share the bank-transfer details.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} /> Arrange bank transfer on WhatsApp
              <ArrowUpRight size={17} />
            </a>
            <p className="donate-email">
              Prefer email? <a href={`mailto:${org.email}`}>{org.email}</a>
            </p>
            <p className="secure-note">
              <Heart size={14} /> Thank you for supporting community health.
            </p>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}
