import type { APIRoute } from "astro";
import { randomUUID } from "node:crypto";
import { saveImage } from "../../../lib/storage";

export const prerender = false;

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const folders = new Set(["profile", "projects", "products", "articles"]);

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;
  if (origin && origin !== expectedOrigin) return new Response("Forbidden", { status: 403 });

  try {
    const form = await request.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "profile");
    if (!folders.has(folder)) {
      return Response.json({ error: "Kategori gambar tidak valid." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return Response.json({ error: "Pilih file foto terlebih dahulu." }, { status: 400 });
    }
    const extension = extensions[file.type];
    if (!extension) {
      return Response.json({ error: "Format foto harus JPG, PNG, WEBP, atau GIF." }, { status: 415 });
    }
    if (file.size < 1 || file.size > 5 * 1024 * 1024) {
      return Response.json({ error: "Ukuran foto maksimal 5 MB." }, { status: 413 });
    }

    const key = folder + "/" + randomUUID() + "." + extension;
    await saveImage(key, file);
    return Response.json({ ok: true, url: "/api/media/" + key });
  } catch (error) {
    console.error("Image upload failed:", error);
    return Response.json({ error: error instanceof Error ? error.message : "Gagal mengunggah foto." }, { status: 500 });
  }
};
