import type { APIRoute } from "astro";
import { clearAdminCookie } from "../../../lib/adminAuth";

export const prerender = false;

export const POST: APIRoute = async () => {
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/admin/login",
      "Set-Cookie": clearAdminCookie(),
      "Cache-Control": "no-store",
    },
  });
};
