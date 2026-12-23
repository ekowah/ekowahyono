import type { APIRoute } from "astro";
import { CONTENT_KEYS, readAllContent, saveContent, type ContentKey } from "../../../lib/siteContent";

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const content = await readAllContent();
    return Response.json({ content }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin content read failed:", error);
    return Response.json({ error: "Gagal membaca database. Periksa koneksi Neon." }, { status: 500 });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;
  if (origin && origin !== expectedOrigin) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const body = await request.json();
    const key = body?.key;
    if (!CONTENT_KEYS.includes(key)) {
      return Response.json({ error: "Bagian konten tidak valid." }, { status: 400 });
    }
    if (body.value === undefined) {
      return Response.json({ error: "Data konten wajib diisi." }, { status: 400 });
    }

    const serialized = JSON.stringify(body.value);
    if (serialized.length > 500_000) {
      return Response.json({ error: "Ukuran konten maksimal 500 KB." }, { status: 413 });
    }

    await saveContent(key as ContentKey, body.value);
    return Response.json({ ok: true, key });
  } catch (error) {
    console.error("Admin content save failed:", error);
    return Response.json({ error: "Gagal menyimpan data ke Neon." }, { status: 500 });
  }
};
