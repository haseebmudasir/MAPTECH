import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Stores a form submission.
 *
 * Priority:
 *  1. Supabase (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY) — production.
 *  2. Local NDJSON file in ./.data — development only, so the form can be
 *     exercised end-to-end without a backend account.
 *
 * In production with no backend configured this throws, and the API returns
 * an error — the visitor never sees a success message for a lost request.
 */
export class StorageNotConfiguredError extends Error {}

export async function storeSubmission(table: "quote_requests" | "contact_messages", record: Record<string, unknown>) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (url && key) {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(record),
      cache: "no-store",
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Supabase insert failed (${res.status}): ${detail.slice(0, 300)}`);
    }
    return { backend: "supabase" as const };
  }

  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_FILE_STORAGE === "true") {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, `${table}.ndjson`), JSON.stringify({ ...record, created_at: new Date().toISOString() }) + "\n");
    return { backend: "file" as const };
  }

  throw new StorageNotConfiguredError("No submission backend is configured.");
}

/** Tiny in-memory rate limiter (per server instance). */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, limit = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > limit;
}
