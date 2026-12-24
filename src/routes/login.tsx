import { useState, type FormEvent } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";

import { PageIntro } from "@/components/outreach/shared";
import { pageHead } from "@/lib/outreach";
import { supabase } from "@/lib/supabase";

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
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function clearUnauthorizedSession(message: string) {
    const { error } = await supabase.auth.signOut();
    setMessage(error ? `${message} Session cleanup failed: ${error.message}` : message);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(`Sign-in failed: ${error.message}`);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (profileError || !profile) {
        await clearUnauthorizedSession(
          profileError
            ? `Could not load your staff profile: ${profileError.message}`
            : "This account does not have a staff profile.",
        );
        return;
      }
      if (profile.role !== "chairman" && profile.role !== "staff") {
        await clearUnauthorizedSession("This account does not have an authorized staff role.");
        return;
      }

      await router.navigate({ to: "/admin", replace: true });
    } catch (error) {
      setMessage(
        error instanceof Error ? `Sign-in failed: ${error.message}` : "Sign-in could not complete.",
      );
    } finally {
      setBusy(false);
    }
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
          <form className="outreach-form" onSubmit={submit}>
            <label className="field" htmlFor="staff-email">
              Email address
              <input id="staff-email" name="email" type="email" autoComplete="username" required />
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
            <button className="button primary" type="submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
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
