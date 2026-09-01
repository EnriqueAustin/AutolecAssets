import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // A production build with no form endpoint ships the enquiry form in stub mode:
  // it tells visitors "we've received your enquiry" and delivers nothing, with no
  // error anywhere. Fail loudly instead of losing the client's leads silently.
  // Set ALLOW_STUB_FORM=1 to build a deliberate demo/preview without delivery.
  if (mode === "production" && !env.VITE_FORM_ENDPOINT && env.ALLOW_STUB_FORM !== "1") {
    throw new Error(
      "VITE_FORM_ENDPOINT is not set — the contact form would silently deliver nowhere.\n" +
        "Set it to the FormSubmit AJAX endpoint for the business inbox (Netlify: Site settings → Environment variables).\n" +
        "To build without form delivery on purpose, set ALLOW_STUB_FORM=1.",
    );
  }

  return {
    plugins: [react(), tailwindcss()],
  };
});
