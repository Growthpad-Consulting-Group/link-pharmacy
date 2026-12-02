import "server-only";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ObjectId } from "mongodb";
import { CV_MAX_BYTES } from "@/lib/careers";
import { cvBucket } from "@/lib/db/collections";

// Each allowed extension, its content type, and the bytes every genuine file of that kind starts with.
const KINDS = {
  pdf: { type: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  docx: { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b, 0x03, 0x04] }, // ZIP
  doc: { type: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] }, // OLE2
} as const;

export type CheckedCv = { bytes: Buffer; name: string; type: string; size: number };

/** Returns the checked file, or a message for the applicant when it is not acceptable. */
export async function checkCvFile(file: File): Promise<CheckedCv | { problem: string }> {
  if (file.size === 0) return { problem: "Choose your CV file" };
  if (file.size > CV_MAX_BYTES) return { problem: "Your CV must be 5 MB or smaller" };

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const kind = KINDS[extension as keyof typeof KINDS];
  if (!kind) return { problem: "Upload your CV as a PDF or Word document" };

  // The browser's content type and the file name can both be wrong, so check the file's first bytes too.
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!kind.magic.every((byte, i) => bytes[i] === byte)) return { problem: "This file does not look like a PDF or Word document" };

  const name = file.name.replace(/[^\w.\- ]/g, "_").slice(0, 150) || `cv.${extension}`;
  return { bytes, name, type: kind.type, size: file.size };
}

export async function storeCvFile(cv: CheckedCv): Promise<ObjectId> {
  const bucket = await cvBucket();
  const upload = bucket.openUploadStream(cv.name, { metadata: { contentType: cv.type } });
  await pipeline(Readable.from([cv.bytes]), upload);
  return upload.id;
}

export async function readCvFile(fileId: ObjectId): Promise<Buffer> {
  const bucket = await cvBucket();
  const chunks: Buffer[] = [];
  for await (const chunk of bucket.openDownloadStream(fileId)) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export async function deleteCvFile(fileId: ObjectId): Promise<void> {
  const bucket = await cvBucket();
  await bucket.delete(fileId).catch(() => undefined);
}
