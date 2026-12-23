import { defineMiddleware } from "astro:middleware";
import { hasAdminSession } from "./lib/adminAuth";

export const onRequest = defineMiddleware((context, next) => {
  const pathname = context.url.pathname;
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isLoginApi = pathname === "/api/admin/login";

  if (!isAdminArea && !isAdminApi) return next();
  if (isLoginPage || isLoginApi) return next();
  if (hasAdminSession(context.request)) return next();

  if (isAdminApi) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return context.redirect("/admin/login");
});
