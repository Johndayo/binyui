import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { UserPlus } from "lucide-react";

import { supabase } from "@/lib/supabase";

const roleSchema = z.enum(["staff", "chairman"]);
const memberSchema = z.object({
  id: z.string().uuid(),
  email: z.string(),
  full_name: z.string(),
  role: roleSchema,
  created_at: z.string(),
});
const membersResponseSchema = z.object({
  ok: z.literal(true),
  members: z.array(memberSchema),
});
const inviteResponseSchema = z.object({
  ok: z.literal(true),
  message: z.string(),
  member: memberSchema,
});

type TeamMember = z.infer<typeof memberSchema>;
type StaffRole = z.infer<typeof roleSchema>;

async function getFunctionErrorMessage(error: Error) {
  const context = "context" in error ? error.context : undefined;
  if (context instanceof Response) {
    try {
      const body: unknown = await context.clone().json();
      if (
        typeof body === "object" &&
        body !== null &&
        "message" in body &&
        typeof body.message === "string"
      ) {
        return body.message;
      }
    } catch {
      return error.message;
    }
  }
  return error.message;
}

export function TeamManagement() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("staff");
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [listError, setListError] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMembers() {
      try {
        const { data, error: functionError } = await supabase.functions.invoke("invite-staff", {
          body: { action: "list" },
        });
        if (functionError) throw new Error(functionError.message);
        const result = membersResponseSchema.safeParse(data);
        if (!result.success) throw new Error("The staff list response was invalid.");
        if (active) setMembers(result.data.members);
      } catch (loadError) {
        if (active) {
          const message =
            loadError instanceof Error
              ? await getFunctionErrorMessage(loadError)
              : "The function returned an unknown error.";
          setListError(`Could not load team members: ${message}`);
        }
      } finally {
        if (active) setLoadingMembers(false);
      }
    }

    void loadMembers();
    return () => {
      active = false;
    };
  }, []);

  async function sendInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSendingInvite(true);
    setInviteError("");
    setFeedback("");
    try {
      const { data, error: functionError } = await supabase.functions.invoke("invite-staff", {
        body: { email: email.trim(), full_name: fullName.trim(), role },
      });
      if (functionError) throw new Error(functionError.message);
      const result = inviteResponseSchema.safeParse(data);
      if (!result.success) throw new Error("The staff invite response was invalid.");
      setMembers((current) => [
        result.data.member,
        ...current.filter((member) => member.id !== result.data.member.id),
      ]);
      setFullName("");
      setEmail("");
      setRole("staff");
      setFeedback(result.data.message);
    } catch (inviteError) {
      const message =
        inviteError instanceof Error
          ? await getFunctionErrorMessage(inviteError)
          : "The function returned an unknown error.";
      setInviteError(`Invite failed: ${message}`);
    } finally {
      setSendingInvite(false);
    }
  }

  return (
    <section className="team-management" aria-labelledby="team-heading">
      <div className="team-management-heading">
        <div>
          <span className="small-label">CHAIRMAN ACCESS</span>
          <h2 id="team-heading">Manage staff</h2>
        </div>
      </div>
      <form className="team-invite-form" onSubmit={sendInvite}>
        <label className="field" htmlFor="staff-full-name">
          Full name
          <input
            id="staff-full-name"
            name="full_name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            maxLength={120}
            autoComplete="name"
            disabled={sendingInvite}
          />
        </label>
        <label className="field" htmlFor="staff-invite-email">
          Email
          <input
            id="staff-invite-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
            autoComplete="email"
            disabled={sendingInvite}
          />
        </label>
        <label className="field" htmlFor="staff-role">
          Role
          <select
            id="staff-role"
            name="role"
            value={role}
            onChange={(event) => setRole(roleSchema.parse(event.target.value))}
            disabled={sendingInvite}
          >
            <option value="staff">Staff</option>
            <option value="chairman">Chairman</option>
          </select>
        </label>
        <button className="button primary" type="submit" disabled={sendingInvite}>
          <UserPlus size={17} />
          {sendingInvite ? "Sending invite…" : "Send Staff Invite"}
        </button>
      </form>
      {inviteError && (
        <p className="form-feedback" role="alert">
          {inviteError}
        </p>
      )}
      {feedback && (
        <p className="form-feedback success" role="status">
          {feedback}
        </p>
      )}

      <div className="team-list-heading">
        <h3>Current team</h3>
        <span>{loadingMembers ? "Loading…" : members.length}</span>
      </div>
      {loadingMembers ? (
        <p role="status">Loading team members…</p>
      ) : listError ? (
        <p className="form-feedback" role="alert">
          {listError}
        </p>
      ) : members.length === 0 ? (
        <p className="admin-empty">No team members found.</p>
      ) : (
        <div className="team-member-list">
          {members.map((member) => (
            <article className="team-member" key={member.id}>
              <div>
                <strong>{member.full_name}</strong>
                <span>{member.email}</span>
              </div>
              <span
                className={`status-pill ${member.role === "chairman" ? "status-approved" : ""}`}
              >
                {member.role}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
