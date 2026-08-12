import "server-only";
import { MockProjectsProvider } from "./mock-projects.provider";
import type { ProjectsProvider } from "./types";

/**
 * Projects will move to Supabase once connected — same swap point as
 * every other service (see hasSupabase in config/environment.ts). Until
 * then this always resolves to the mock provider.
 */
let provider: ProjectsProvider | null = null;

export function getProjectsProvider(): ProjectsProvider {
  if (!provider) provider = new MockProjectsProvider();
  return provider;
}

export * from "./types";
