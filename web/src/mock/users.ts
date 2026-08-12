/**
 * MOCK DATA — demo organization and team. Replace once Supabase Auth is
 * connected (see services/auth and lib/supabase). Never real credentials.
 */
import type { Organization, User } from "@/types";
import { daysAgo } from "./utils";

export const mockOrganization: Organization = {
  id: "org_stelzen_lab",
  name: "Stelzen Lab",
  slug: "stelzen-lab",
  createdAt: daysAgo(400),
};

export const mockUsers: User[] = [
  {
    id: "user_niklas",
    organizationId: mockOrganization.id,
    name: "Niklas",
    email: "niklas@stelzenlab.com",
    role: "owner",
    title: "Founder",
    createdAt: daysAgo(400),
  },
  {
    id: "user_partner",
    organizationId: mockOrganization.id,
    name: "Jonas",
    email: "jonas@stelzenlab.com",
    role: "partner",
    title: "Co-Founder",
    createdAt: daysAgo(400),
  },
];

/** The signed-in user for Demo Mode. Swapped for a real session once Supabase Auth is wired up. */
export const currentMockUser = mockUsers[0];
