import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Heart,
  HeartHandshake,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldPlus,
  Stethoscope,
  X,
} from "lucide-react";

import { org, whatsapp } from "@/lib/outreach";
import { photos } from "./media";

export function Arrow() {
  return <ArrowUpRight size={17} aria-hidden="true" />;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  );
}

export function Icon({ kind, size = 24 }: { kind: string; size?: number }) {
  if (kind === "emergency" || kind === "kit") return <ShieldPlus size={size} />;
  if (kind === "training") return <BookOpen size={size} />;
  if (kind === "community") return <HeartHandshake size={size} />;
  return <Stethoscope size={size} />;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      to="/"
      className={`brand ${footer ? "brand-footer" : ""}`}
      aria-label="Binyui Mobile Health Outreach home"
    >
      <img src={photos.emblem} alt="" width="49" height="49" />
      <span>
        <strong>BINYUI</strong>
        <small>MOBILE HEALTH OUTREACH</small>
      </span>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav aria-label="Main navigation" className="desktop-nav">
          <Link to="/" activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about">About Us</Link>
          <Link to="/programs">Programs</Link>
          <Link to="/volunteer">Volunteer</Link>
          <Link to="/donate">Donate</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <Link to="/donate" className="button donate header-donate">
          <Heart size={15} /> Donate Now <Arrow />
        </Link>
        <button
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav">
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/programs">Programs</Link>
          <Link to="/volunteer">Volunteer</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/donate">Donate Now</Link>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Brand footer />
          <p>
            Where hospitals are far,
            <br />
            we go to the people.
          </p>
          <span className="footer-location">
            <MapPin size={15} /> Cross River State, Nigeria
          </span>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/programs">What We Do</Link>
          <Link to="/" hash="programs">
            Our Impact
          </Link>
        </div>
        <div>
          <h3>Get involved</h3>
          <Link to="/donate">Donate</Link>
          <Link to="/volunteer">Volunteer</Link>
          <Link to="/contact">Partner With Us</Link>
        </div>
        <div className="footer-contact">
          <h3>Get in touch</h3>
          <a href={`mailto:${org.email}`}>
            <Mail size={15} />
            {org.email}
          </a>
          <a
            href={whatsapp("Hello Binyui, I would like to get in touch.")}
            target="_blank"
            rel="noreferrer"
          >
            <Phone size={15} />
            +234 707 967 7218
          </a>
          <a
            href={whatsapp("Hello Binyui, I would like to get in touch.", true)}
            target="_blank"
            rel="noreferrer"
          >
            <Phone size={15} />
            +237 674 269 027
          </a>
          <p>
            {org.address}
            <br />
            RC: {org.registration}
            <br />
            SCUML RN: {org.scuml}
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Binyui Mobile Health Outreach. All rights reserved.</span>
        <span>Compassion. Care. Community.</span>
      </div>
    </footer>
  );
}

export function ClosingCTA() {
  return (
    <section className="closing-outer">
      <div className="container closing">
        <div>
          <span className="small-label">A LITTLE CARE. A LASTING DIFFERENCE.</span>
          <h2>
            Together, we can reach
            <br />
            the next 10,000 lives.
          </h2>
          <p>Every gift, every hour, every helping hand brings us closer.</p>
        </div>
        <div className="closing-actions">
          <Link to="/donate" className="button donate">
            Donate to Save a Life <Arrow />
          </Link>
          <Link to="/volunteer" className="button light-outline">
            Become a Volunteer <ArrowRight size={17} />
          </Link>
        </div>
        <HeartHandshake className="closing-art" size={240} strokeWidth={0.6} />
      </div>
    </section>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="page-intro">
      <div className="container">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}

export function SiteLayout({
  children,
  closing = false,
}: {
  children: ReactNode;
  closing?: boolean;
}) {
  return (
    <>
      <Header />
      <main>{children}</main>
      {closing && <ClosingCTA />}
      <Footer />
    </>
  );
}
