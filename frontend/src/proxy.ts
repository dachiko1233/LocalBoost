import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 "proxy" (formerly middleware): locale detection + redirects ("/" -> "/en").
export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
};
