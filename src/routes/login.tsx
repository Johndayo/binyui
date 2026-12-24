import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageIntro } from "@/components/outreach/shared";
import { pageHead } from "@/lib/outreach";

export const Route = createFileRoute("/login")({
  head: () =>
    pageHead(
      "Staff & Chairman Sign-in",
      "Staff and Chairman sign-in for Binyui Missions & Reports.",
    ),
  component: LoginPage,
});

function LoginPage() {
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Sign-in is not connected yet. Your credentials were not sent or saved.");
  }

  return (
    <>
      <PageIntro
        eyebrow="STAFF ACCESS"
        title="Staff & Chairman sign-in"
        description="Sign-in access for submitting and reviewing mission reports."
      />
      <section className="section container">
        <div className="admin-panel login-panel">
          <p className="admin-notice" role="note">
            Sign-in is a UI scaffold only. Authentication is not configured.
          </p>
          <form className="outreach-form" onSubmit={submit}>
            <label className="field" htmlFor="staff-email">
              Email address
              <input
                id="staff-email"
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label className="field" htmlFor="staff-password">
              Password
              <input
                id="staff-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button className="button primary" type="submit">
              Sign in
            </button>
            {message && (
              <p className="form-feedback" role="status">
                {message}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
