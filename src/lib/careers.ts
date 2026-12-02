// Job and application types, labels, sample jobs and helpers. Safe to import from client components.

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const JOB_DEPARTMENTS = [
  "Pharmacy",
  "Clinic",
  "Retail & wellness",
  "Delivery & logistics",
  "Customer care",
  "Head office",
] as const;
export type JobDepartment = (typeof JOB_DEPARTMENTS)[number];

export type Job = {
  slug: string;
  title: string;
  department: JobDepartment;
  location: string;
  type: EmploymentType;
  /** One or two sentences shown in the job list. */
  summary: string;
  /** Plain text. Blank lines separate paragraphs. */
  description: string;
  /** One requirement per line. */
  requirements: string;
  /** YYYY-MM-DD, or "" when the role stays open until filled. */
  closingDate: string;
};

export type ManagedJob = Job & { published: boolean; applicationCount: number };

export const APPLICATION_STATUSES = ["new", "reviewing", "interview", "offered", "hired", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  interview: "Interview",
  offered: "Offer made",
  hired: "Hired",
  rejected: "Not progressed",
};

/** Applications sent from the "Send us your CV" form are not tied to a job. */
export const GENERAL_APPLICATION = "general";

export type ApplicationSummary = {
  id: string;
  jobSlug: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  status: ApplicationStatus;
  createdAt: string; // ISO
};

export type ApplicationDetail = ApplicationSummary & {
  coverLetter: string;
  cvName: string;
  cvSize: number;
  notes: string;
};

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_ACCEPT = ".pdf,.doc,.docx";

// Sample roles copied into the database on first run. Edit or delete them in the admin portal.
export const SAMPLE_JOBS: (Job & { published: boolean })[] = [
  {
    slug: "pharmacist-central",
    title: "Pharmacist",
    department: "Pharmacy",
    location: "Central branch",
    type: "Full-time",
    summary: "Dispense prescriptions, advise customers on their medicines and help run a busy community pharmacy.",
    description:
      "You will join the pharmacy team at our Central branch, dispensing prescriptions accurately and giving clear, friendly advice on medicines and everyday health.\n\nYou will also support our pharmacy assistants, take part in health days and help us keep high clinical standards.",
    requirements:
      "A pharmacy degree and current registration with the pharmacy council\nGood knowledge of prescription and over-the-counter medicines\nClear, patient communication\nExperience in community pharmacy is an advantage",
    closingDate: "",
    published: true,
  },
  {
    slug: "pharmacy-assistant-riverside",
    title: "Pharmacy assistant",
    department: "Pharmacy",
    location: "Riverside branch",
    type: "Part-time",
    summary: "Help customers in store, support our pharmacists and keep the dispensary running smoothly.",
    description:
      "As a pharmacy assistant you will be the first person many customers meet. You will help them find the right products, take in prescriptions and support the pharmacist in the dispensary.\n\nFull training is provided.",
    requirements:
      "A friendly, helpful manner\nGood attention to detail\nAble to work some weekends\nA pharmacy assistant qualification is an advantage, but not required",
    closingDate: "",
    published: true,
  },
  {
    slug: "clinic-nurse",
    title: "Clinic nurse",
    department: "Clinic",
    location: "Link Mediclinic",
    type: "Full-time",
    summary: "Run health checks, give vaccinations and support our doctors at Link Mediclinic.",
    description:
      "You will work alongside our doctors at Link Mediclinic, running health checks, giving vaccinations and helping patients understand their care.\n\nThis is a great role for a nurse who enjoys variety and building relationships with patients.",
    requirements:
      "A nursing qualification and current registration\nAt least two years of clinical experience\nConfident giving vaccinations and running health checks\nA caring, organised approach",
    closingDate: "",
    published: true,
  },
];

/** "5 December 2026" */
export function formatJobDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
