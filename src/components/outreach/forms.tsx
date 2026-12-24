import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import {
  contactSchema,
  crossRiverLGAs,
  volunteerSchema,
  volunteerWhatsapp,
  whatsapp,
} from "@/lib/outreach";
import { submitContact, submitVolunteer } from "@/lib/submissions.functions";
export function OutreachForm({ volunteer = false }: { volunteer?: boolean }) {
  const [fields, setFields] = useState({
    name: "",
    email: "",
    message: "",
    skill: "",
    lga: "",
    phone: "",
    whatsappNumber: "",
    trap: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof typeof fields, string>>>({});
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);
  const contactCall = useServerFn(submitContact);
  const volunteerCall = useServerFn(submitVolunteer);
  const mutation = useMutation({
    mutationFn: async () =>
      volunteer
        ? volunteerCall({ data: volunteerSchema.parse(fields) })
        : contactCall({ data: contactSchema.parse(fields) }),
    onSuccess: (result) => {
      setSuccess(result.ok);
      setFeedback(result.message);
    },
    onError: () => {
      setSuccess(false);
      setFeedback("Your message could not be saved. Please try again or use WhatsApp.");
    },
  });
  function displayValidationErrors(
    issues: Array<{ path: PropertyKey[]; message: string }>,
  ) {
    const nextErrors: Partial<Record<keyof typeof fields, string>> = {};
    for (const issue of issues) {
      const key = issue.path[0];
      if (typeof key === "string" && key in fields) {
        nextErrors[key as keyof typeof fields] ??= issue.message;
      }
    }
    setFieldErrors(nextErrors);
    setFeedback("Please correct the highlighted fields.");
    setSuccess(false);
  }
  function updateField(key: keyof typeof fields, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    setFeedback("");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const result = (volunteer ? volunteerSchema : contactSchema).safeParse(fields);
    if (!result.success) {
      displayValidationErrors(result.error.issues);
      return;
    }
    setFieldErrors({});
    setFeedback("");
    mutation.mutate();
  }
  function field(label: string, key: keyof typeof fields, type = "text", placeholder = "") {
    const id = `${key}-field`;
    return (
      <label className="field" htmlFor={id}>
        {label}
        <input
          id={id}
          name={key}
          type={type}
          value={fields[key]}
          onChange={(e) => updateField(key, e.target.value)}
          required
          maxLength={key === "email" ? 255 : key === "phone" || key === "whatsappNumber" ? 25 : 150}
          placeholder={placeholder}
          autoComplete={
            key === "name" ? "name" : key === "phone" || key === "whatsappNumber" ? "tel" : undefined
          }
          inputMode={key === "phone" || key === "whatsappNumber" ? "tel" : undefined}
          disabled={success}
          aria-invalid={Boolean(fieldErrors[key])}
          aria-describedby={fieldErrors[key] ? `${id}-error` : undefined}
        />
        {fieldErrors[key] && (
          <span className="field-error" id={`${id}-error`}>
            {fieldErrors[key]}
          </span>
        )}
      </label>
    );
  }
  function share() {
    const result = volunteerSchema.safeParse(fields);
    if (!result.success) {
      displayValidationErrors(result.error.issues);
      return;
    }
    setFieldErrors({});
    setFeedback("");
    window.open(volunteerWhatsapp(result.data), "_blank", "noopener,noreferrer");
  }
  return (
    <form onSubmit={submit} className="outreach-form">
      <div className="form-heading">
        <h2>{volunteer ? "Find your place in our team." : "Let’s make a difference."}</h2>
        <p>
          {volunteer
            ? "Tell us a little about yourself and how you’d like to help."
            : "Have a question, an idea or a partnership in mind? We’d love to hear from you."}
        </p>
      </div>
      <div className="form-grid">
        {field("Full name", "name", "text", "Your name")}
        {volunteer ? (
          <label className="field" htmlFor="lga-field">
            Local Government Area
            <select
              id="lga-field"
              name="lga"
              value={fields.lga}
              onChange={(e) => updateField("lga", e.target.value)}
              required
              disabled={success}
              aria-invalid={Boolean(fieldErrors.lga)}
              aria-describedby={fieldErrors.lga ? "lga-field-error" : undefined}
            >
              <option value="">Select your LGA</option>
              {crossRiverLGAs.map((lga) => (
                <option value={lga} key={lga}>
                  {lga}
                </option>
              ))}
            </select>
            {fieldErrors.lga && (
              <span className="field-error" id="lga-field-error">
                {fieldErrors.lga}
              </span>
            )}
          </label>
        ) : (
          field("Email address", "email", "email", "you@example.com")
        )}
        {volunteer && field("Phone number", "phone", "tel", "e.g. +234 800 000 0000")}
        {volunteer &&
          field("WhatsApp number", "whatsappNumber", "tel", "WhatsApp-enabled number")}
      </div>
      {volunteer ? (
        field("Skill or preferred role", "skill", "text", "How would you like to help?")
      ) : (
        <label className="field">
          Your message
          <textarea
            id="message-field"
            name="message"
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            value={fields.message}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="Tell us how we can help…"
            disabled={success}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "message-field-error" : undefined}
          />
          {fieldErrors.message && (
            <span className="field-error" id="message-field-error">
              {fieldErrors.message}
            </span>
          )}
        </label>
      )}
      <div className="trap" aria-hidden="true">
        <label>
          Leave empty
          <input
            tabIndex={-1}
            autoComplete="off"
            value={fields.trap}
            onChange={(e) => updateField("trap", e.target.value)}
          />
        </label>
      </div>
      <p className="form-note">
        Your details are saved privately for the Binyui team. Please don’t include medical history.
      </p>
      <button type="submit" className="button primary" disabled={mutation.isPending || success}>
        {success ? (
          <>
            <CheckCircle2 size={18} /> Submitted
          </>
        ) : (
          <>
            {mutation.isPending
              ? "Saving…"
              : volunteer
                ? "Send Volunteer Application"
                : "Send Message"}
            <ArrowUpRight size={17} />
          </>
        )}
      </button>
      {feedback && (
        <p className={`form-feedback ${success ? "success" : ""}`} role="status">
          {feedback}
        </p>
      )}
      <div className="form-alternative">
        <span>Prefer a conversation?</span>
        {volunteer ? (
          <button type="button" className="text-link" onClick={share}>
            Send details on WhatsApp <ArrowUpRight size={15} />
          </button>
        ) : (
          <a
            className="text-link"
            href={whatsapp("Hello Binyui, I would like to get in touch.")}
            target="_blank"
            rel="noreferrer"
          >
            Chat on WhatsApp <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </form>
  );
}
