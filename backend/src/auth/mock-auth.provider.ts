import { randomUUID } from "node:crypto";
import { createSigner, createVerifier } from "fast-jwt";
import { env, isPlaceholder } from "../config/env.js";
import { AppError } from "../types/errors.js";
import type { AuthContext } from "../types/auth.js";
import { permissionsForRole } from "../security/rbac.js";
import { findMockUserByEmail, findMockUserById, mockOrganization } from "./mock-users.js";
import type { AuthProvider } from "./provider.js";

// Mock Mode issues its own signed tokens so the full auth chain
// (login → verify → authorize) is exercisable without Supabase. Falls
// back to a fixed dev-only secret when AUTH_SECRET is unset/placeholder
// — acceptable ONLY because this provider is never selected once
// MOCK_MODE is off (see auth.service.ts).
const effectiveSecret =
  env.auth.secret && !isPlaceholder(env.auth.secret) ? env.auth.secret : "mock-mode-dev-secret-never-use-in-production";

const sign = createSigner({ key: effectiveSecret, expiresIn: env.auth.tokenTtlMinutes * 60_000 });
const verify = createVerifier({ key: effectiveSecret });

interface MockTokenPayload {
  sub: string;
  sid: string;
}

/**
 * Local, network-free auth provider. Accepts login for any of the
 * seeded mock users (see mock-users.ts) — this is intentionally NOT a
 * real password check. It exists purely so the rest of the system
 * (authorization, audit, every protected route) can be built and
 * tested end-to-end before Supabase Auth is connected.
 */
export class MockAuthProvider implements AuthProvider {
  readonly key = "mock" as const;

  async login(email: string, _password: string): Promise<{ token: string; context: AuthContext }> {
    const user = findMockUserByEmail(email);
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid credentials.");
    }
    const sessionId = randomUUID();
    const token = sign({ sub: user.id, sid: sessionId } satisfies MockTokenPayload);
    return {
      token,
      context: {
        user,
        organization: mockOrganization,
        permissions: permissionsForRole(user.role),
        mode: "mock",
        sessionId,
      },
    };
  }

  async verifyToken(token: string): Promise<AuthContext | null> {
    let payload: MockTokenPayload;
    try {
      payload = verify(token) as MockTokenPayload;
    } catch {
      return null;
    }

    const user = findMockUserById(payload.sub);
    if (!user) return null;

    return {
      user,
      organization: mockOrganization,
      permissions: permissionsForRole(user.role),
      mode: "mock",
      sessionId: payload.sid,
    };
  }
}
