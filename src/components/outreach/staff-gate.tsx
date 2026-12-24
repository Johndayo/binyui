import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useRouter } from "@tanstack/react-router";

import { supabase, type StaffProfile } from "@/lib/supabase";

type GateState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: StaffProfile };

const StaffProfileContext = createContext<StaffProfile | null>(null);

export function StaffGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<GateState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function verifyStaffSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) return;
        if (error) {
          setState({ status: "error", message: `Could not verify your session: ${error.message}` });
          return;
        }
        if (!data.session) {
          void router.navigate({ to: "/login", replace: true });
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id,email,full_name,role,created_at")
          .eq("id", data.session.user.id)
          .maybeSingle();
        if (!active) return;
        if (profileError) {
          setState({
            status: "error",
            message: `Could not load your staff profile: ${profileError.message}`,
          });
          return;
        }
        if (!profile || (profile.role !== "chairman" && profile.role !== "staff")) {
          setState({
            status: "error",
            message: "Your account does not have an active staff or Chairman profile.",
          });
          return;
        }

        setState({ status: "ready", profile });
      } catch (error) {
        if (active) {
          setState({
            status: "error",
            message: `Could not verify staff access: ${
              error instanceof Error ? error.message : "request failed"
            }`,
          });
        }
      }
    }

    void verifyStaffSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && active) {
        void router.navigate({ to: "/login", replace: true });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (state.status === "loading") {
    return (
      <section className="section container">
        <p role="status">Checking staff access…</p>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="section container">
        <p className="form-feedback" role="alert">
          {state.message}
        </p>
        <Link className="text-link" to="/login">
          Return to staff sign-in
        </Link>
      </section>
    );
  }

  return (
    <StaffProfileContext.Provider value={state.profile}>
      {children}
    </StaffProfileContext.Provider>
  );
}

export function useStaffProfile() {
  const profile = useContext(StaffProfileContext);
  if (!profile) {
    throw new Error("useStaffProfile must be used within a protected staff route.");
  }
  return profile;
}
