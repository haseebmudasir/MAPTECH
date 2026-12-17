import "server-only";
import type { z } from "zod";
import { rateLimited, storeSubmission, StorageNotConfiguredError } from "./submissions";

type Table = "quote_requests" | "contact_messages";

export async function handleSubmission<S extends z.ZodType<{ company?: string }>>(
  request: Request,
  schema: S,
  table: Table,
  toRecord: (data: z.infer<S>) => Record<string, unknown>,
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return Response.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, { status: 422 });
  }

  // Honeypot filled → silently accept without storing (bots only).
  if (parsed.data.company) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(`${table}:${ip}`)) {
    return Response.json({ ok: false, error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  try {
    await storeSubmission(table, toRecord(parsed.data));
    return Response.json({ ok: true });
  } catch (err) {
    console.error(`[${table}] submission failed:`, err);
    const notConfigured = err instanceof StorageNotConfiguredError;
    return Response.json(
      {
        ok: false,
        error: notConfigured
          ? "Online requests are not available yet. Please contact us by phone or WhatsApp."
          : "We couldn't send your request. Please try again, or contact us by phone or WhatsApp.",
      },
      { status: notConfigured ? 503 : 502 },
    );
  }
}
