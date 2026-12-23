import type { APIRoute } from "astro";
import { checkAdminCredentials, createAdminCookie } from "../../../lib/adminAuth";

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;
  if (origin && origin !== expectedOrigin) {
    return new Response("Forbidden", { status: 403 });
  }

  const form = await request.formData();
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");

  try {
    if (!checkAdminCredentials(email, password)) {
      return redirect("/admin/login?error=1", 303);
    }

    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin",
        "Set-Cookie": createAdminCookie(),
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Admin login is not configured. Set the required Vercel environment variables.", {
      status: 503,
    });
  }
};
