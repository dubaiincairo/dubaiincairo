import { useId, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const COUNTRIES = [
  "Egypt", "Saudi Arabia", "United Arab Emirates", "Kuwait", "Qatar", "Bahrain", "Oman",
  "Jordan", "Lebanon", "Iraq", "Syria", "Palestine", "Yemen", "Sudan", "Libya", "Tunisia",
  "Algeria", "Morocco",
];

const MAX_CV_BYTES = 5 * 1024 * 1024;

const extension = (file: File) => file.name.split(".").pop()?.toLowerCase() ?? "";

const cvProblem = (file: File) => {
  if (extension(file) !== "pdf") return "Choose a PDF file";
  if (file.size > MAX_CV_BYTES) return "Choose a file smaller than 5 MB";
  return "";
};

const EMPTY = { firstName: "", lastName: "", email: "", mobile: "", country: "", city: "", degree: "", gradYear: "", linkedin: "" };
type FormState = typeof EMPTY;
type FieldName = keyof FormState | "resume";

const validate = (form: FormState, resume: File | null) => {
  const e: Partial<Record<FieldName, string>> = {};
  if (!form.firstName.trim()) e.firstName = "Enter your first name";
  if (!form.lastName.trim()) e.lastName = "Enter your last name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address";
  if (!/^[+()\d\s-]{7,20}$/.test(form.mobile.trim())) e.mobile = "Enter a valid mobile number";
  if (!form.country.trim()) e.country = "Enter your country";
  if (form.gradYear && !/^(19|20)\d{2}$/.test(form.gradYear.trim())) e.gradYear = "Enter a year, such as 2024";
  if (form.linkedin.trim() && !/^(https?:\/\/)?([\w-]+\.)?linkedin\.com\//i.test(form.linkedin.trim())) e.linkedin = "Enter a LinkedIn address";
  if (!resume) e.resume = "Add your CV";
  return e;
};

const submitApplication = async (job: { id: string; title: string }, form: FormState, resume: File) => {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data: file, error: uploadError } = await supabase.storage
    .from("applications")
    .upload(`${job.id || "general"}/${crypto.randomUUID()}-resume.${extension(resume)}`, resume);
  if (uploadError) throw uploadError;

  const linkedin = form.linkedin.trim();
  const applicant = {
    job_title: job.title,
    first_name: form.firstName.trim(),
    last_name: form.lastName.trim(),
    email: form.email.trim(),
    mobile: form.mobile.trim(),
    country: form.country.trim(),
    city: form.city.trim(),
  };
  const linkedinUrl = linkedin && !/^https?:\/\//i.test(linkedin) ? `https://${linkedin}` : linkedin;

  const { error } = await supabase.from("job_applications").insert({
    ...applicant,
    job_id: job.id || null,
    bachelor_degree: form.degree.trim(),
    graduation_year: form.gradYear.trim() || null,
    linkedin_url: linkedinUrl,
    resume_url: file.path,
  });
  if (error) throw error;

  // The application is saved at this point, so a failed email isn't an error for the applicant.
  supabase.functions
    .invoke("send-notification", {
      body: {
        type: "application",
        data: { ...applicant, degree: form.degree.trim(), grad_year: form.gradYear.trim(), linkedin: linkedinUrl },
      },
    })
    .catch(() => {});
};

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

const Field = ({ id, label, required, error, children }: FieldProps) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted-foreground">
      {label}
      {required && " *"}
    </label>
    {children}
    {error && <p id={`${id}-error`} className="mt-1 text-xs text-destructive">{error}</p>}
  </div>
);

interface ApplyModalProps {
  jobTitle: string;
  jobId: string;
  onClose: () => void;
}

const ApplyModal = ({ jobTitle, jobId, onClose }: ApplyModalProps) => {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [resume, setResume] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const id = (name: FieldName) => `${formId}-${name}`;
  const field = (name: keyof FormState) => ({
    id: id(name),
    name,
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [name]: e.target.value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
    className: "bg-background/60",
  });

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    const problem = cvProblem(file);
    setErrors((prev) => ({ ...prev, resume: problem || undefined }));
    setResume(problem ? null : file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form, resume);
    setErrors(found);
    const first = ([...Object.keys(EMPTY), "resume"] as FieldName[]).find((name) => found[name]);
    if (first || !resume) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await submitApplication({ id: jobId, title: jobTitle }, form, resume);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="z-[100] w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-card">
        {status === "sent" ? (
          <div role="status" className="py-6 text-center">
            <CheckCircle2 aria-hidden="true" className="mx-auto mb-4 h-12 w-12 text-primary" />
            <DialogTitle className="mb-2 font-display text-xl font-bold">Application sent</DialogTitle>
            <DialogDescription className="mb-6">
              Thank you, {form.firstName.trim()}. We received your application for {jobTitle} and will contact you by email or phone.
            </DialogDescription>
            <Button onClick={onClose}>Done</Button>
          </div>
        ) : (
          <>
            <div className="border-b border-border pb-4 pr-8">
              <DialogTitle className="font-display text-xl font-bold">Apply for {jobTitle}</DialogTitle>
              <DialogDescription className="mt-1">Fields marked * are required.</DialogDescription>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={id("firstName")} label="First name" required error={errors.firstName}>
                  <Input {...field("firstName")} autoComplete="given-name" required />
                </Field>
                <Field id={id("lastName")} label="Last name" required error={errors.lastName}>
                  <Input {...field("lastName")} autoComplete="family-name" required />
                </Field>
                <Field id={id("email")} label="Email" required error={errors.email}>
                  <Input {...field("email")} type="email" autoComplete="email" required />
                </Field>
                <Field id={id("mobile")} label="Mobile number" required error={errors.mobile}>
                  <Input {...field("mobile")} type="tel" autoComplete="tel" placeholder="+20 100 000 0000" required />
                </Field>
                <Field id={id("country")} label="Country of residence" required error={errors.country}>
                  <Input {...field("country")} list={`${formId}-countries`} autoComplete="country-name" required />
                  <datalist id={`${formId}-countries`}>
                    {COUNTRIES.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </Field>
                <Field id={id("city")} label="City" error={errors.city}>
                  <Input {...field("city")} autoComplete="address-level2" />
                </Field>
                <Field id={id("degree")} label="Degree and field of study" error={errors.degree}>
                  <Input {...field("degree")} />
                </Field>
                <Field id={id("gradYear")} label="Graduation year" error={errors.gradYear}>
                  <Input {...field("gradYear")} inputMode="numeric" maxLength={4} />
                </Field>
              </div>

              <Field id={id("linkedin")} label="LinkedIn profile" error={errors.linkedin}>
                <Input {...field("linkedin")} type="url" placeholder="linkedin.com/in/yourprofile" />
              </Field>

              <Field id={id("resume")} label="CV" required error={errors.resume}>
                <div
                  onDragOver={(e: DragEvent) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e: DragEvent) => { e.preventDefault(); setDragging(false); chooseFile(e.dataTransfer.files[0]); }}
                  className={cn(
                    "relative flex min-h-[72px] items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border px-4 py-4 text-sm transition-colors focus-within:border-primary hover:border-primary/40",
                    dragging && "border-primary bg-primary/10",
                    errors.resume && "border-destructive/60",
                  )}
                >
                  {resume ? <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" /> : <Upload aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />}
                  <span className="truncate text-muted-foreground">{resume ? resume.name : "Choose a file or drop it here (PDF, up to 5 MB)"}</span>
                  {/* Covers the box, so it can be clicked anywhere and reached with the keyboard. */}
                  <input
                    ref={fileRef}
                    id={id("resume")}
                    name="resume"
                    type="file"
                    accept=".pdf,application/pdf"
                    aria-invalid={!!errors.resume}
                    aria-describedby={errors.resume ? `${id("resume")}-error` : undefined}
                    onChange={(e) => chooseFile(e.target.files?.[0])}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  {resume && (
                    <button
                      type="button"
                      aria-label="Remove CV"
                      onClick={() => {
                        setResume(null);
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </Field>

              <p role="alert" className="text-sm text-destructive empty:hidden">
                {status === "failed" &&
                  "Your application wasn't sent. Check your connection and try again, or email your CV to info@dubaiincairo.com."}
              </p>

              <Button type="submit" disabled={status === "sending"} className="w-full font-display font-semibold">
                {status === "sending" && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {status === "sending" ? "Sending..." : "Send application"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                We use these details only for hiring. See our{" "}
                <a href="/privacy" target="_blank" className="underline hover:text-foreground">privacy policy</a>.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ApplyModal;
