import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { contactSchema, volunteerSchema, volunteerWhatsapp, whatsapp } from "@/lib/outreach";
import { submitContact, submitVolunteer } from "@/lib/submissions.functions";
export function OutreachForm({ volunteer = false }: { volunteer?: boolean }) {
  const [fields, setFields] = useState({
    name: "",
    email: "",
    message: "",
    location: "",
    skill: "",
    contact: "",
    trap: "",
  });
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
  function submit(e: FormEvent) {
    e.preventDefault();
    const result = (volunteer ? volunteerSchema : contactSchema).safeParse(fields);
    if (!result.success) {
      setFeedback(result.error.issues[0]?.message ?? "Please check your details.");
      setSuccess(false);
      return;
    }
    setFeedback("");
    mutation.mutate();
  }
  function field(label: string, key: keyof typeof fields, type = "text", placeholder = "") {
    return (
      <label className="field">
        {label}
        <input
          type={type}
          value={fields[key]}
          onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
          required
          maxLength={key === "email" || key === "contact" ? 255 : 150}
          placeholder={placeholder}
          disabled={success}
        />
      </label>
    );
  }
  function share() {
    const result = volunteerSchema.safeParse(fields);
    if (!result.success) {
      setSuccess(false);
      setFeedback(result.error.issues[0]?.message ?? "Please fill in your details.");
      return;
    }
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
        {volunteer
          ? field("Location", "location", "text", "City, state or country")
          : field("Email address", "email", "email", "you@example.com")}
      </div>
      {volunteer ? (
        <>
          {field("Skill or preferred role", "skill", "text", "How would you like to help?")}
          {field("Phone number or email", "contact", "text", "How can we reach you?")}
        </>
      ) : (
        <label className="field">
          Your message
          <textarea
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            value={fields.message}
            onChange={(e) => setFields({ ...fields, message: e.target.value })}
            placeholder="Tell us how we can help…"
            disabled={success}
          />
        </label>
      )}
      <div className="trap" aria-hidden="true">
        <label>
          Leave empty
          <input
            tabIndex={-1}
            autoComplete="off"
            value={fields.trap}
            onChange={(e) => setFields({ ...fields, trap: e.target.value })}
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
