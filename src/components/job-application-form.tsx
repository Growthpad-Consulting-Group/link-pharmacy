"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@iconify/react";
import { CV_ACCEPT, CV_MAX_BYTES } from "@/lib/careers";

type Field = "name" | "email" | "phone" | "coverLetter" | "cv" | "consent";
type Errors = Partial<Record<Field, string[]>>;

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-brand/40 aria-[invalid=true]:border-rose-400";

function FieldMessage({ messages }: { messages?: string[] }) {
  return messages?.[0] ? <span className="mt-1.5 block text-xs text-rose-600">{messages[0]}</span> : null;
}

/** Job application with a CV upload. `job` is the job's slug, or "general" for an open CV submission. */
export function JobApplicationForm({ job, jobTitle }: { job: string; jobTitle?: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [fileName, setFileName] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    form.set("job", job);
    form.set("consent", form.get("consent") === "on" ? "true" : "");

    // Catch the most common problem before uploading.
    const cv = form.get("cv");
    if (!(cv instanceof File) || cv.size === 0) {
      setErrors({ cv: ["Choose your CV file"] });
      setError("Please attach your CV");
      return;
    }
    if (cv.size > CV_MAX_BYTES) {
      setErrors({ cv: ["Your CV must be 5 MB or smaller"] });
      setError("Your CV cannot be uploaded");
      return;
    }

    setSubmitting(true);
    setError(null);
    setErrors({});
    try {
      const res = await fetch("/api/careers/apply", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        if (data.issues) setErrors(data.issues as Errors);
        return;
      }
      setSent(true);
      formElement.reset();
      setFileName(null);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-sm bg-white p-10 text-center text-ink">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/30">
          <Icon icon="lucide:check" className="h-7 w-7" aria-hidden />
        </span>
        <h3 className="text-xl font-bold">Thank you, your application is in</h3>
        <p className="max-w-md text-ink/80">
          {jobTitle ? `We have received your application for ${jobTitle}.` : "We have received your CV."} Our team will
          review it and contact you if your experience is a good match.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-sm bg-white p-6 text-ink sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium sm:col-span-2">
          Full name
          <input name="name" autoComplete="name" required aria-invalid={Boolean(errors.name)} className={inputClass} />
          <FieldMessage messages={errors.name} />
        </label>
        <label className="block text-sm font-medium">
          Email
          <input name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} className={inputClass} />
          <FieldMessage messages={errors.email} />
        </label>
        <label className="block text-sm font-medium">
          Phone number
          <input name="phone" type="tel" autoComplete="tel" required aria-invalid={Boolean(errors.phone)} className={inputClass} />
          <FieldMessage messages={errors.phone} />
        </label>
      </div>

      <div className="text-sm font-medium">
        <span id="cv-label">CV</span>
        <label
          className={`mt-1.5 flex cursor-pointer items-center gap-3 rounded-md border-2 border-dashed px-4 py-4 transition hover:bg-slate-50 focus-within:ring-2 focus-within:ring-brand/40 ${
            errors.cv ? "border-rose-400" : "border-slate-300"
          }`}
        >
          <Icon icon={fileName ? "lucide:file-check" : "lucide:upload"} className="h-6 w-6 shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{fileName ?? "Choose your CV"}</span>
            <span className="block text-xs font-normal text-muted">PDF or Word document, up to 5 MB</span>
          </span>
          <input
            name="cv"
            type="file"
            accept={CV_ACCEPT}
            required
            aria-labelledby="cv-label"
            aria-invalid={Boolean(errors.cv)}
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            className="sr-only"
          />
        </label>
        <FieldMessage messages={errors.cv} />
      </div>

      <label className="block text-sm font-medium">
        Cover letter <span className="font-normal text-muted">(optional)</span>
        <textarea
          name="coverLetter"
          rows={5}
          aria-invalid={Boolean(errors.coverLetter)}
          placeholder="Tell us a little about yourself and why you would like to join Link"
          className={`${inputClass} resize-y`}
        />
        <FieldMessage messages={errors.coverLetter} />
      </label>

      <label className="flex items-start gap-3 text-sm">
        <input name="consent" type="checkbox" required aria-invalid={Boolean(errors.consent)} className="mt-0.5 h-4 w-4 shrink-0 accent-ink" />
        <span>
          I agree that Link may keep my details and CV to review my application.
          <FieldMessage messages={errors.consent} />
        </span>
      </label>

      {error && (
        <p role="alert" className="flex items-start gap-3 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <Icon icon="lucide:circle-alert" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-3 rounded-md bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85 disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? "Sending…" : "Send application"}
        <span className="h-5 w-px bg-current opacity-30" aria-hidden />
        <Icon icon="lucide:arrow-right" className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}
