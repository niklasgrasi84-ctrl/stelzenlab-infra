import helmet from "@fastify/helmet";
import type { App } from "../types/http.js";

/**
 * This backend serves JSON only — no HTML, no inline scripts, nothing
 * a browser should ever render as a page. The CSP below reflects that:
 * deny everything by default rather than trying to enumerate what a UI
 * would need (there isn't one here).
 */
export async function registerSecurityHeaders(app: App) {
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    hsts: { maxAge: 15552000, includeSubDomains: true, preload: false },
    referrerPolicy: { policy: "no-referrer" },
    xContentTypeOptions: true,
    frameguard: { action: "deny" },
    // Fastify responses aren't cross-origin-embeddable resources; keep permissive
    // enough that legitimate frontend fetches aren't blocked by COEP/COOP quirks.
    crossOriginResourcePolicy: { policy: "same-site" },
  });
}
