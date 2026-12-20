"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CircleAlert } from "lucide-react";
import { sendContactMessage, type ContactState } from "@/app/actions/contact";
import {
  CONTACT_REASONS,
  EMAIL_MAX,
  MESSAGE_MAX,
  NAME_MAX,
  findFieldErrors,
  type ContactData,
  type ContactFieldErrors,
} from "@/lib/contact/validate";
import { EMAIL_ADDRESS } from "@/components/utils/externalLinks";
import TurnstileWidget from "@/components/homepage/TurnstileWidget";

const EMPTY_VALUES: ContactData = { reason: "", name: "", email: "", message: "" };
const FIELD_ORDER = ["name", "email", "message"] as const;
/** From this many characters the message count shows. */
const MESSAGE_WARN = 1800;

const labelClass =
  "block font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-text-secondary)]";
const fieldLabelClass = `${labelClass} transition-colors group-focus-within:text-[color:var(--cs-signal-text)]`;
// Fields are a light well closed by a 1px line; the drawn underline carries focus and error.
const inputClass =
  "peer mt-1.5 block w-full rounded-none border-0 border-b border-[color:var(--cs-structural-line-strong)] bg-[color:var(--cs-reading-surface)] px-3 py-2.5 font-sans text-base text-[color:var(--cs-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]";

/** Focus draws the line: a 2px signal underline scales in from the left. An invalid field
 *  keeps it drawn in error red, redrawn from the left as the error appears (field-invalid). */
function DrawnUnderline() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-[color:var(--cs-signal)] transition-transform duration-[180ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] peer-focus:scale-x-100 peer-aria-invalid:scale-x-100 peer-aria-invalid:bg-[color:var(--cs-error)] motion-safe:peer-aria-invalid:animate-[field-invalid_320ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
    />
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-2 text-sm text-[color:var(--cs-error)]">
      <CircleAlert size={14} aria-hidden="true" className="shrink-0" />
      {message}
    </p>
  );
}

/**
 * "Write another" remounts the sheet: empty values, a fresh `started_at`, and a new Turnstile
 * widget, since each token is single-use.
 */
export default function ContactForm() {
  const [round, setRound] = useState(0);
  return <ContactSheetForm key={round} focusName={round > 0} onWriteAnother={() => setRound((r) => r + 1)} />;
}

function ContactSheetForm({ focusName, onWriteAnother }: { focusName: boolean; onWriteAnother: () => void }) {
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    message: `${uid}-message`,
  };
  const countId = `${uid}-message-count`;
  const errorId = (field: keyof typeof ids) => `${ids[field]}-error`;

  const [values, setValues] = useState<ContactData>(EMPTY_VALUES);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [turnstileFailed, setTurnstileFailed] = useState(false);
  const [challengeShown, setChallengeShown] = useState(false);
  // A valid submit pressed before Turnstile has a token waits here and sends once it arrives.
  const [awaitingToken, setAwaitingToken] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  const sentRef = useRef<HTMLParagraphElement>(null);

  // Render time for the minimum fill-time check. Recorded after mount so server HTML matches,
  // and added to the payload at submit.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (focusName) document.getElementById(ids.name)?.focus();
  }, [focusName, ids.name]);

  const focusFirstInvalid = (fieldErrors: ContactFieldErrors) => {
    const first = FIELD_ORDER.find((field) => fieldErrors[field]);
    if (first) document.getElementById(ids[first])?.focus();
  };

  const [state, formAction, pending] = useActionState(
    async (prev: ContactState, formData: FormData) => {
      formData.set("started_at", String(startedAt.current));
      const next = await sendContactMessage(prev, formData);
      if (next.status === "invalid") {
        setErrors(next.fieldErrors);
        focusFirstInvalid(next.fieldErrors);
      }
      return next;
    },
    { status: "idle" },
  );

  useEffect(() => {
    if (state.status === "sent") sentRef.current?.focus();
  }, [state.status]);

  const update = (field: keyof ContactData, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) setErrors({ ...errors, [field]: findFieldErrors(next)[field] });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Dispatch manually: a form `action` prop makes React reset the form afterwards,
    // which unchecks the controlled reason radio in the Failed state.
    event.preventDefault();
    const fieldErrors = findFieldErrors(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setAwaitingToken(false);
      focusFirstInvalid(fieldErrors);
      return;
    }
    const formData = new FormData(event.currentTarget);
    // Each token is single-use and the widget resets after every send, so a quick retry can
    // land before the next token. Without Turnstile at all, send anyway and let the server answer.
    if (!formData.get("cf-turnstile-response") && !turnstileFailed) {
      setAwaitingToken(true);
      return;
    }
    setAwaitingToken(false);
    startTransition(() => formAction(formData));
  };

  const waiting = awaitingToken && !turnstileFailed;

  const sent = state.status === "sent";
  const describedBy = (field: keyof typeof ids) => (errors[field] ? errorId(field) : undefined);

  return (
    <form
      ref={formRef}
      method="post"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      aria-label="Contact form"
      className="flex flex-col gap-8"
    >
      {/* Once sent, the success line replaces the fields, so the dialog shrinks to fit it */}
      <div className="relative">
        <div className={sent ? "hidden" : "flex flex-col gap-7"}>
          <div className="grid gap-8 md:grid-cols-2 md:gap-6">
            <div className="group">
              <label htmlFor={ids.name} className={fieldLabelClass}>Name</label>
              <div className="relative">
                <input
                  id={ids.name}
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={NAME_MAX}
                  value={values.name}
                  onChange={(e) => update("name", e.target.value)}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={describedBy("name")}
                  className={inputClass}
                />
                <DrawnUnderline />
              </div>
              <FieldError id={errorId("name")} message={errors.name} />
            </div>

            <div className="group">
              <label htmlFor={ids.email} className={fieldLabelClass}>Email</label>
              <div className="relative">
                <input
                  id={ids.email}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={EMAIL_MAX}
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={describedBy("email")}
                  className={inputClass}
                />
                <DrawnUnderline />
              </div>
              <FieldError id={errorId("email")} message={errors.email} />
            </div>
          </div>

          <div className="group">
            <label htmlFor={ids.message} className={fieldLabelClass}>Message</label>
            <div className="relative">
              <textarea
                id={ids.message}
                name="message"
                rows={6}
                required
                maxLength={MESSAGE_MAX}
                value={values.message}
                onChange={(e) => update("message", e.target.value)}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={[describedBy("message"), countId].filter(Boolean).join(" ")}
                className={`${inputClass} resize-y`}
              />
              <DrawnUnderline />
            </div>
            <FieldError id={errorId("message")} message={errors.message} />
            {/* The count appears near the limit; screen readers get it on focus via aria-describedby */}
            <p id={countId} className="mt-2 text-right font-[family-name:var(--font-mono)] text-xs tabular-nums text-[color:var(--cs-signal-text)]">
              {values.message.length >= MESSAGE_WARN && <span aria-hidden="true">{values.message.length} / {MESSAGE_MAX}</span>}
              <span className="sr-only">{values.message.length} of {MESSAGE_MAX} characters</span>
            </p>
          </div>

          {/* Optional, so it sits after the message and stays quiet: text options, the chosen one marked */}
          <fieldset>
            <legend className={labelClass}>Reason (optional)</legend>
            <div className="mt-1 flex flex-wrap gap-x-6">
              {CONTACT_REASONS.map((reason) => (
                <label
                  key={reason}
                  className="group/reason inline-flex min-h-11 cursor-pointer items-center gap-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-text-secondary)] transition-colors hover:text-[color:var(--cs-text-primary)] has-checked:text-[color:var(--cs-text-primary)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--cs-focus-ring)]"
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={values.reason === reason}
                    onChange={() => update("reason", reason)}
                  />
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full border border-current group-has-checked/reason:bg-current" />
                  {reason}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Honeypot: hidden from people and assistive tech, bots fill it */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor={`${uid}-company-site`}>Company site</label>
            <input id={`${uid}-company-site`} name="company_site" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>
        </div>

        {sent && (
          <div className="flex flex-col items-start gap-6">
            {/* Contact status-line grammar: signal leader, live dot, wraps only at the separator */}
            <p
              ref={sentRef}
              tabIndex={-1}
              aria-live="polite"
              className="flex items-start gap-3 font-[family-name:var(--font-mono)] text-xs uppercase leading-relaxed tracking-widest text-[color:var(--cs-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cs-focus-ring)]"
            >
              <span aria-hidden="true" className="mt-[0.6rem] h-px w-8 shrink-0 bg-[color:var(--cs-signal)] md:w-12" />
              {/* Sent stamp: a ring drawn closed around a tick */}
              <svg aria-hidden="true" data-draw="ring" data-contact-sent viewBox="0 0 20 20" className="sent-stamp -mt-0.5 size-5 shrink-0 text-[color:var(--cs-signal-text)]">
                <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M6 10.5 L9 13.2 L14.2 7.2" fill="none" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="min-w-0">
                <span className="whitespace-nowrap">Sent ·</span>{" "}
                <span className="whitespace-nowrap">I&apos;ll reply to </span>
                {/* An address too long for the line breaks inside itself, never before it */}
                <span className="[overflow-wrap:anywhere]">{values.email.trim()}</span>
              </span>
            </p>
            <button
              type="button"
              onClick={onWriteAnother}
              className="inline-flex min-h-11 items-center font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-text-secondary)] underline decoration-[color:var(--cs-structural-line-strong)] underline-offset-4 transition-colors hover:text-[color:var(--cs-text-primary)] hover:decoration-[color:var(--cs-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]"
            >
              Write another
            </button>
          </div>
        )}
      </div>

      {!sent && (state.status === "error" || turnstileFailed) &&
        (state.status === "error" && state.reason === "challenge" ? (
          <p role="alert" className="flex items-start gap-2 text-sm text-[color:var(--cs-text-primary)]">
            <CircleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>Couldn&apos;t confirm you&apos;re human. Try again.</span>
          </p>
        ) : (
          <div>
            <p role="alert" className="flex items-start gap-2 text-sm text-[color:var(--cs-text-primary)]">
              <CircleAlert size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>
                {state.status === "error"
                  ? "Couldn't send. Your message is still here. Try again, or email me directly."
                  : "The form isn't available right now. Email me directly."}
              </span>
            </p>
            <a
              href={`mailto:${EMAIL_ADDRESS}`}
              className="mt-2 inline-flex min-h-11 items-center break-all font-[family-name:var(--font-mono)] text-sm text-[color:var(--cs-text-primary)] underline decoration-[color:var(--cs-structural-line-strong)] underline-offset-4 transition-colors hover:decoration-[color:var(--cs-text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]"
            >
              {EMAIL_ADDRESS}
            </a>
          </div>
        ))}

      {/* One block with the Send row: the widget's container is empty until a challenge shows,
          so it takes no gap of its own */}
      <div>
        <TurnstileWidget
          resetKey={state}
          onLoadError={() => setTurnstileFailed(true)}
          onInteractive={setChallengeShown}
          onToken={() => {
            if (awaitingToken) formRef.current?.requestSubmit();
          }}
        />

        <div className={sent ? "hidden" : `flex items-center ${challengeShown ? "mt-8" : ""}`}>
          <button
            type="submit"
            disabled={pending || waiting}
            className="group inline-flex h-12 shrink-0 items-center gap-2 self-start border-2 border-[color:var(--cs-text-primary)] bg-[color:var(--cs-text-primary)] px-5 font-[family-name:var(--font-mono)] text-xs font-bold uppercase tracking-widest text-[color:var(--cs-foundation)] transition-transform enabled:hover:-translate-x-px enabled:hover:-translate-y-px disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]"
          >
            {pending ? "Sending" : waiting ? "Verifying" : "Send"}
            <ArrowRight size={14} aria-hidden="true" className="transition-transform group-enabled:group-hover:translate-x-0.5" />
          </button>
          <span role="status" className="sr-only">
            {waiting ? "Verifying you're human. Your message sends when that's done." : ""}
          </span>
        </div>
      </div>
    </form>
  );
}
