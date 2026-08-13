import type { Organization, User } from "../types/auth.js";

/** MOCK DATA — demo organization and team, used only when MOCK_MODE is active. */
export const mockOrganization: Organization = {
  id: "org_stelzen_lab",
  name: "Stelzen Lab",
  slug: "stelzen-lab",
};

export const mockUsers: User[] = [
  { id: "user_niklas", organizationId: mockOrganization.id, email: "niklas@stelzenlab.com", name: "Niklas", role: "OWNER" },
  { id: "user_jonas", organizationId: mockOrganization.id, email: "jonas@stelzenlab.com", name: "Jonas", role: "PARTNER" },
  { id: "user_employee", organizationId: mockOrganization.id, email: "employee@stelzenlab.com", name: "Demo Employee", role: "EMPLOYEE" },
  { id: "user_viewer", organizationId: mockOrganization.id, email: "viewer@stelzenlab.com", name: "Demo Viewer", role: "VIEWER" },
];

export function findMockUserByEmail(email: string): User | undefined {
  return mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findMockUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}
