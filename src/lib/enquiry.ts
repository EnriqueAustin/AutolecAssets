export type EnquiryPayload = {
  name: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
};

// Real delivery only happens when an endpoint is configured. Set VITE_FORM_ENDPOINT
// in a .env file (locally) or a Netlify environment variable (production) to go live.
// We use FormSubmit (https://formsubmit.co) — a no-backend form-to-email service that
// suits this static Netlify build. Point the endpoint at the AJAX route so it returns
// JSON instead of redirecting, e.g.:
//   VITE_FORM_ENDPOINT=https://formsubmit.co/ajax/you@example.com
// Until it's set, submissions are stubbed: logged locally and "succeed" without
// reaching any inbox.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;

export const isLiveDelivery = Boolean(ENDPOINT);

export async function submitEnquiry(payload: EnquiryPayload): Promise<void> {
  if (!ENDPOINT) {
    // STUB MODE — no endpoint configured. Do not deliver to any inbox yet.
    // Only log in development: the payload carries the visitor's name, email and
    // phone, which must never reach a production browser console (POPIA).
    if (import.meta.env.DEV) {
      console.info("[enquiry stub] would deliver:", payload);
    }
    await new Promise((resolve) => setTimeout(resolve, 600));
    return;
  }

  // FormSubmit control fields (underscore-prefixed) shape the delivered email:
  //  _subject      — the email subject line
  //  _template     — "basic" lists each field with plain formatting
  //  _replyto      — hitting Reply goes to the visitor, not FormSubmit
  //  _captcha      — "false" skips FormSubmit's captcha page (needed for AJAX posts)
  // The other keys are printed verbatim as the field labels in the email. Keep them
  // single words: FormSubmit fails to deliver the fields when a key contains a space.
  const body = {
    Name: payload.name,
    Email: payload.email,
    Phone: payload.phone,
    Enquiry: payload.subject || "",
    Message: payload.message,
    _subject: `New enquiry from ${payload.name || "website visitor"} — AAA Autolec website`,
    _template: "basic",
    _replyto: payload.email,
    _captcha: "false",
  };

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Enquiry delivery failed (${res.status})`);
  }

  // FormSubmit returns HTTP 200 even when it *holds* a submission (e.g. an
  // unactivated form), reporting the real outcome in the JSON body's `success`
  // field (which may be the boolean true or the string "true"). Treat anything
  // else as a failure so a held submission surfaces as an error instead of a
  // false "Thanks — we've received your enquiry".
  const data = (await res.json().catch(() => null)) as { success?: unknown; message?: string } | null;
  const ok = data?.success === true || data?.success === "true";
  if (!ok) {
    throw new Error(`Enquiry not delivered: ${data?.message ?? "unknown response from form service"}`);
  }
}
