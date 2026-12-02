import { z } from "zod";
import { SERVICES } from "@/lib/branches";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES, JOB_DEPARTMENTS } from "@/lib/careers";
import { APPOINTMENT_STATUSES, CONTACT_STATUSES } from "@/lib/db/models";
import { htmlToText, sanitizeArticleHtml } from "./html";
import { TAG_MAX_LENGTH, normaliseTag } from "./names";

const slug = z
  .string()
  .trim()
  .min(3, "Use at least 3 characters")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, numbers and hyphens only")
  .refine((value) => value !== "new", "“new” is reserved, choose another address");

export const articleSchema = z.object({
  slug: slug.optional(),
  title: z.string().trim().min(3, "Enter a title").max(160),
  excerpt: z.string().trim().min(10, "Write a short summary").max(400),
  // Checked against the category list in the database by the route, since categories are now managed.
  category: z.string().trim().min(1, "Choose a category").max(60),
  tags: z
    .array(z.string().max(100))
    .max(20, "Use up to 20 tags")
    .transform((list) => [...new Set(list.map(normaliseTag).filter(Boolean))])
    .refine((list) => list.every((tag) => tag.length <= TAG_MAX_LENGTH), `Tags can be at most ${TAG_MAX_LENGTH} characters`),
  date: z.iso.date("Use the format YYYY-MM-DD"),
  readTime: z.string().trim().min(3).max(30),
  image: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value.startsWith("/") || value.startsWith("https://"), "Choose an image from the media library"),
  html: z
    .string()
    .max(200_000, "The article is too long")
    .transform((value) => sanitizeArticleHtml(value))
    .refine((value) => htmlToText(value).length > 0, "Add some article text"),
  published: z.boolean(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(60, "Use 60 characters or fewer"),
});

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Use at least 2 characters")
    .max(TAG_MAX_LENGTH, `Use ${TAG_MAX_LENGTH} characters or fewer`),
});

export const branchSchema = z.object({
  id: slug.optional(),
  name: z.string().trim().min(3).max(120),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(40),
  email: z.union([z.literal(""), z.email("Enter a valid email address").max(120)]),
  hours: z.string().trim().min(3).max(200),
  services: z.array(z.enum(SERVICES)).max(SERVICES.length),
});

/** 24-hour clock time, e.g. "09:30". */
const time = z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use the format HH:MM");

export const eventSchema = z
  .object({
    slug: slug.optional(),
    title: z.string().trim().min(3, "Enter a title").max(160),
    summary: z.string().trim().min(10, "Write a short summary").max(300),
    description: z.string().trim().max(10_000, "The description is too long"),
    date: z.iso.date("Use the format YYYY-MM-DD"),
    startTime: time,
    endTime: z.union([time, z.literal("")]),
    location: z.string().trim().min(2, "Enter where the event takes place").max(160),
    image: z
      .string()
      .trim()
      .max(500)
      .refine((value) => value.startsWith("/") || value.startsWith("https://"), "Choose an image from the media library"),
    featured: z.boolean(),
    published: z.boolean(),
  })
  .refine((event) => !event.endTime || event.endTime > event.startTime, {
    path: ["endTime"],
    message: "The end time must be after the start time",
  });

export const jobSchema = z.object({
  slug: slug.optional(),
  title: z.string().trim().min(3, "Enter a job title").max(120),
  department: z.enum(JOB_DEPARTMENTS, { error: "Choose a department" }),
  location: z.string().trim().min(2, "Enter where the role is based").max(120),
  type: z.enum(EMPLOYMENT_TYPES, { error: "Choose a job type" }),
  summary: z.string().trim().min(10, "Write a short summary").max(300),
  description: z.string().trim().min(20, "Describe the role").max(10_000, "The description is too long"),
  requirements: z.string().trim().max(5_000, "The requirements are too long"),
  closingDate: z.union([z.iso.date("Use the format YYYY-MM-DD"), z.literal("")]),
  published: z.boolean(),
});

/** The text fields of a public job application. The CV file is checked separately. */
export const applicationSchema = z.object({
  job: z.string().trim().min(1).max(120),
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.email("Enter a valid email address").max(200).transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(40),
  coverLetter: z.string().trim().max(5_000, "Please keep your message under 5,000 characters"),
  consent: z.literal("true", { error: "Please confirm we can keep your details to review your application" }),
});

export const applicationUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  notes: z.string().max(5_000, "Notes can be up to 5,000 characters").optional(),
});

export const subscribeSchema = z.object({
  email: z.email("Enter a valid email address").max(200).transform((value) => value.toLowerCase()),
  consent: z.literal("true", { error: "Please confirm you want to receive emails" }),
});

export const contactStatusSchema = z.object({ status: z.enum(CONTACT_STATUSES) });
export const appointmentStatusSchema = z.object({ status: z.enum(APPOINTMENT_STATUSES) });
export const subscriberStatusSchema = z.object({ status: z.enum(["subscribed", "unsubscribed"]) });
