import type { APIRoute } from "astro";
import { checkAdminCredentials, createAdminCookie, getAdminConfigError } from "../../../lib/adminAuth";

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;
  if (origin && origin !== expectedOrigin) {
    return new Response("Forbidden", { status: 403 });
  }

  const configError = getAdminConfigError();
  if (configError) {
    return new Response("Konfigurasi admin belum lengkap: " + configError, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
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
  } catch (error) {
    console.error("Admin login error:", error);
    return new Response("Login admin gagal diproses. Periksa konfigurasi Vercel dan log fungsi.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
};
