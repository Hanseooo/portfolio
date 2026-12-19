"use server";

import { getResendEnv, getTurnstileSecret } from "@/lib/contact/env";
import {
  trimContactData,
  validateContactSubmission,
  type ContactData,
  type ContactFieldErrors,
  type ContactFields,
} from "@/lib/contact/validate";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; fieldErrors: ContactFieldErrors; values: ContactData }
  | { status: "error"; reason: "send" | "challenge"; values: ContactData };

const RESEND_URL = "https://api.resend.com/emails";
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
// Per provider call: a hung provider ends in the send error instead of holding the form open.
const PROVIDER_TIMEOUT_MS = 5_000;

async function passesChallenge(token: string, secret: string) {
  const response = await fetch(SITEVERIFY_URL, {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
    cache: "no-store",
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  if (!response.ok) return false;
  const outcome = (await response.json()) as { success?: boolean };
  return outcome.success === true;
}

function readFields(formData: FormData): ContactFields {
  const read = (key: keyof ContactFields) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    reason: read("reason"),
    name: read("name"),
    email: read("email"),
    message: read("message"),
    company_site: read("company_site"),
    started_at: read("started_at"),
  };
}

function buildEmail(data: ContactData, from: string, to: string) {
  const name = data.name.replace(/[\r\n]+/g, " ");
  return {
    from,
    to,
    reply_to: data.email,
    subject: `[Portfolio] ${data.reason || "Message"} from ${name}`,
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Reason: ${data.reason || "None given"}`,
      "",
      data.message,
    ].join("\n"),
  };
}

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const fields = readFields(formData);
  const values = trimContactData(fields);

  const result = validateContactSubmission(fields, Date.now());
  if (result.kind === "bot") return { status: "sent" };
  if (result.kind === "invalid") return { status: "invalid", fieldErrors: result.fieldErrors, values };

  try {
    const token = formData.get("cf-turnstile-response");
    const human = await passesChallenge(typeof token === "string" ? token : "", getTurnstileSecret());
    if (!human) {
      console.error("[contact] Turnstile check failed");
      return { status: "error", reason: "challenge", values };
    }

    const env = getResendEnv();
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildEmail(result.data, env.from, env.to)),
      cache: "no-store",
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });
    if (!response.ok) {
      // Resend's error body names the bad field ("Invalid `from` field"). It never echoes the key or the message.
      const detail = await response.json().then(
        (body: { message?: unknown }) => (typeof body.message === "string" ? body.message : ""),
        () => "",
      );
      console.error(`[contact] Resend responded ${response.status} ${detail}`.trim());
      return { status: "error", reason: "send", values };
    }
  } catch (error) {
    // Name only: never log the key, the payload, or the message body.
    console.error(`[contact] Send failed: ${error instanceof Error ? error.name : "unknown error"}`);
    return { status: "error", reason: "send", values };
  }

  return { status: "sent" };
}
