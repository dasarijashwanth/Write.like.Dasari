import { ensureReviewsTable, formatReviewDate, hasReviewsDatabase } from "@/lib/reviewsDb";

export const dynamic = "force-dynamic";

const HOUR = 60 * 60 * 1000;
const MAX_POSTS_PER_HOUR = 5;
const hits = new Map<string, number[]>();

function overLimit(visitor: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(visitor) ?? []).filter((time) => now - time < HOUR);
  if (recent.length >= MAX_POSTS_PER_HOUR) return true;
  hits.set(visitor, [...recent, now]);
  return false;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  if (!hasReviewsDatabase()) {
    return Response.json({ configured: false, reviews: [] });
  }

  try {
    const sql = await ensureReviewsTable();
    if (!sql) return Response.json({ configured: false, reviews: [] });

    const rows = (await sql`
      SELECT id, name, role, rating, comment, created_at
      FROM reviews
      ORDER BY created_at DESC
      LIMIT 100
    `) as {
      id: number | string;
      name: string;
      role: string;
      rating: number;
      comment: string;
      created_at: string | Date;
    }[];

    return Response.json({
      configured: true,
      reviews: rows.map((row) => ({
        id: String(row.id),
        name: row.name,
        role: row.role || "LinkedIn writer",
        rating: Number(row.rating),
        comment: row.comment,
        date: formatReviewDate(row.created_at),
      })),
    });
  } catch (error) {
    console.error("Failed to load reviews", error);
    return fail("Could not load reviews right now.", 500);
  }
}

export async function POST(request: Request) {
  if (!hasReviewsDatabase()) {
    return fail("Shared reviews database is not connected yet.", 503);
  }

  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    role?: unknown;
    rating?: unknown;
    comment?: unknown;
    website?: unknown;
  } | null;

  if (!body) return fail("Invalid review payload.", 400);

  // Silent honeypot check for automated spam bots.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  const role = typeof body.role === "string" && body.role.trim()
    ? body.role.trim().slice(0, 60)
    : "LinkedIn writer";
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 500) : "";
  const rating = Number(body.rating);

  if (name.length < 1) return fail("Please enter your name.", 400);
  if (comment.length < 3) return fail("Please write a short review before submitting.", 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail("Rating must be between 1 and 5.", 400);
  }

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (overLimit(visitor)) {
    return fail("Too many reviews submitted from this network. Please try again later.", 429);
  }

  try {
    const sql = await ensureReviewsTable();
    if (!sql) return fail("Shared reviews database is not connected yet.", 503);

    const rows = (await sql`
      INSERT INTO reviews (name, role, rating, comment)
      VALUES (${name}, ${role}, ${rating}, ${comment})
      RETURNING id, name, role, rating, comment, created_at
    `) as {
      id: number | string;
      name: string;
      role: string;
      rating: number;
      comment: string;
      created_at: string | Date;
    }[];

    const row = rows[0];
    return Response.json(
      {
        review: {
          id: String(row.id),
          name: row.name,
          role: row.role || "LinkedIn writer",
          rating: Number(row.rating),
          comment: row.comment,
          date: formatReviewDate(row.created_at),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save review", error);
    return fail("Could not save your review right now. Please try again.", 500);
  }
}
