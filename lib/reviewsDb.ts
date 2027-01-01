import { neon } from "@neondatabase/serverless";

export interface PublicReview {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
}

let _schemaReady: Promise<void> | null = null;

export function hasReviewsDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getReviewsSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export async function ensureReviewsTable() {
  const sql = getReviewsSql();
  if (!sql) return null;

  if (!_schemaReady) {
    _schemaReady = sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        role VARCHAR(60) NOT NULL DEFAULT 'LinkedIn writer',
        rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment VARCHAR(500) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
      .then(() => undefined)
      .catch((error) => {
        _schemaReady = null;
        throw error;
      });
  }

  await _schemaReady;
  return sql;
}

export function formatReviewDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Recent";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
