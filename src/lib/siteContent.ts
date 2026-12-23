import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not configured in Vercel.");
}

const sql = neon(connectionString);

export const CONTENT_KEYS = ["profile", "homepage", "projects", "products", "articles", "settings"] as const;
export type ContentKey = (typeof CONTENT_KEYS)[number];

export async function ensureContentTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS site_content (
      content_key TEXT PRIMARY KEY,
      content_value JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

export async function readAllContent() {
  await ensureContentTable();
  const rows = await sql`SELECT content_key, content_value, updated_at FROM site_content ORDER BY content_key`;
  return Object.fromEntries(rows.map((row) => [String(row.content_key), row.content_value]));
}

export async function saveContent(key: ContentKey, value: unknown) {
  await ensureContentTable();
  const serialized = JSON.stringify(value);
  await sql`
    INSERT INTO site_content (content_key, content_value, updated_at)
    VALUES (${key}, ${serialized}::jsonb, NOW())
    ON CONFLICT (content_key)
    DO UPDATE SET content_value = EXCLUDED.content_value, updated_at = NOW()
  `;
}
