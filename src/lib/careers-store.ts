import "server-only";
import { randomUUID } from "node:crypto";
import type { Filter } from "mongodb";
import {
  type ApplicationDetail,
  type ApplicationStatus,
  type ApplicationSummary,
  type Job,
  type ManagedJob,
} from "@/lib/careers";
import { ensureContentSeeded } from "@/lib/content/seed";
import { collections } from "@/lib/db/collections";
import { isDuplicateKeyError } from "@/lib/db/mongo";
import type { ApplicationDoc, JobDoc } from "@/lib/db/models";
import { todayIso } from "@/lib/events";
import { deleteCvFile, storeCvFile, type CheckedCv } from "@/lib/cv-files";

export type JobInput = Omit<Job, "slug"> & { published: boolean };

function toJob(doc: JobDoc): Job {
  return {
    slug: doc._id,
    title: doc.title,
    department: doc.department,
    location: doc.location,
    type: doc.type,
    summary: doc.summary,
    description: doc.description,
    requirements: doc.requirements,
    closingDate: doc.closingDate,
  };
}

/** Published jobs whose closing date has not passed. */
function openFilter(): Filter<JobDoc> {
  return { published: true, $or: [{ closingDate: "" }, { closingDate: { $gte: todayIso() } }] };
}

// ---- Jobs (public) -------------------------------------------------------

/** Open roles, grouped naturally by department then title. */
export async function listOpenJobs(): Promise<Job[]> {
  await ensureContentSeeded();
  const { jobs } = await collections();
  const docs = await jobs.find(openFilter()).sort({ department: 1, title: 1 }).toArray();
  return docs.map(toJob);
}

export async function getOpenJob(slug: string): Promise<Job | null> {
  await ensureContentSeeded();
  const { jobs } = await collections();
  const doc = await jobs.findOne({ _id: slug, ...openFilter() });
  return doc ? toJob(doc) : null;
}

// ---- Jobs (admin) --------------------------------------------------------

export async function listAllJobs(): Promise<ManagedJob[]> {
  await ensureContentSeeded();
  const { jobs, applications } = await collections();
  const [docs, counts] = await Promise.all([
    jobs.find({}).sort({ updatedAt: -1 }).toArray(),
    applications.aggregate<{ _id: string; count: number }>([{ $group: { _id: "$jobSlug", count: { $sum: 1 } } }]).toArray(),
  ]);
  const countBySlug = new Map(counts.map((c) => [c._id, c.count]));
  return docs.map((doc) => ({ ...toJob(doc), published: doc.published, applicationCount: countBySlug.get(doc._id) ?? 0 }));
}

export async function getJobForEdit(slug: string): Promise<ManagedJob | null> {
  await ensureContentSeeded();
  const { jobs, applications } = await collections();
  const doc = await jobs.findOne({ _id: slug });
  if (!doc) return null;
  const applicationCount = await applications.countDocuments({ jobSlug: slug });
  return { ...toJob(doc), published: doc.published, applicationCount };
}

export async function createJob(slug: string, input: JobInput): Promise<boolean> {
  await ensureContentSeeded();
  const { jobs } = await collections();
  const now = new Date();
  try {
    await jobs.insertOne({ _id: slug, ...input, createdAt: now, updatedAt: now });
    return true;
  } catch (error) {
    if (isDuplicateKeyError(error)) return false;
    throw error;
  }
}

export async function updateJob(slug: string, input: JobInput): Promise<boolean> {
  await ensureContentSeeded();
  const { jobs } = await collections();
  const result = await jobs.updateOne({ _id: slug }, { $set: { ...input, updatedAt: new Date() } });
  return result.matchedCount > 0;
}

/** Deletes the job post. Its applications are kept, with the job title they were sent for. */
export async function deleteJob(slug: string): Promise<boolean> {
  await ensureContentSeeded();
  const { jobs } = await collections();
  const result = await jobs.deleteOne({ _id: slug });
  return result.deletedCount > 0;
}

// ---- Applications --------------------------------------------------------

function toSummary(doc: ApplicationDoc): ApplicationSummary {
  return {
    id: doc._id,
    jobSlug: doc.jobSlug,
    jobTitle: doc.jobTitle,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
  };
}

function toDetail(doc: ApplicationDoc): ApplicationDetail {
  return { ...toSummary(doc), coverLetter: doc.coverLetter, cvName: doc.cvName, cvSize: doc.cvSize, notes: doc.notes };
}

export type NewApplication = { jobSlug: string; jobTitle: string; name: string; email: string; phone: string; coverLetter: string };

export async function createApplication(input: NewApplication, cv: CheckedCv): Promise<string> {
  const { applications } = await collections();
  const cvFileId = await storeCvFile(cv);
  const now = new Date();
  const id = randomUUID();
  try {
    await applications.insertOne({
      _id: id,
      ...input,
      cvFileId,
      cvName: cv.name,
      cvType: cv.type,
      cvSize: cv.size,
      status: "new",
      notes: "",
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    await deleteCvFile(cvFileId); // do not leave an orphaned CV behind
    throw error;
  }
  return id;
}

export async function listApplications(filter: { status?: ApplicationStatus; job?: string }): Promise<ApplicationSummary[]> {
  const { applications } = await collections();
  const query: Filter<ApplicationDoc> = {};
  if (filter.status) query.status = filter.status;
  if (filter.job) query.jobSlug = filter.job;
  const docs = await applications
    .find(query, { projection: { coverLetter: 0, notes: 0 } })
    .sort({ createdAt: -1 })
    .limit(500)
    .toArray();
  return docs.map(toSummary);
}

/** How many applications are in each status, for the filter tabs. */
export async function countApplicationsByStatus(job?: string): Promise<Record<string, number>> {
  const { applications } = await collections();
  const rows = await applications
    .aggregate<{ _id: string; count: number }>([...(job ? [{ $match: { jobSlug: job } }] : []), { $group: { _id: "$status", count: { $sum: 1 } } }])
    .toArray();
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
}

export async function getApplication(id: string): Promise<ApplicationDetail | null> {
  const { applications } = await collections();
  const doc = await applications.findOne({ _id: id });
  return doc ? toDetail(doc) : null;
}

export async function getApplicationCv(id: string): Promise<Pick<ApplicationDoc, "cvFileId" | "cvName" | "cvType" | "name"> | null> {
  const { applications } = await collections();
  return applications.findOne({ _id: id }, { projection: { cvFileId: 1, cvName: 1, cvType: 1, name: 1 } });
}

export async function updateApplication(id: string, changes: { status?: ApplicationStatus; notes?: string }): Promise<boolean> {
  const { applications } = await collections();
  const result = await applications.updateOne({ _id: id }, { $set: { ...changes, updatedAt: new Date() } });
  return result.matchedCount > 0;
}

/** Deletes the application and its CV, for example when a candidate asks for their data to be removed. */
export async function deleteApplication(id: string): Promise<boolean> {
  const { applications } = await collections();
  const doc = await applications.findOneAndDelete({ _id: id });
  if (!doc) return false;
  await deleteCvFile(doc.cvFileId);
  return true;
}
