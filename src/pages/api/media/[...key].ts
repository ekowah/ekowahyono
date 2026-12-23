import type { APIRoute } from "astro";
import { readImage } from "../../../lib/storage";

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const key = params.key || "";
  if (!/^(profile|projects|products|articles)\/[a-f0-9-]+\.(jpg|png|webp|gif)$/i.test(key)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const object = await readImage(key);
    if (!object.Body) return new Response("Not found", { status: 404 });
    const bytes = await object.Body.transformToByteArray();
    return new Response(bytes, {
      headers: {
        "Content-Type": object.ContentType || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Image read failed:", error);
    return new Response("Not found", { status: 404 });
  }
};
