import type { Automation } from "../../types/domain.js";
import type { AutomationProvider } from "./types.js";

const mockAutomations: Automation[] = [
  { id: "auto_lead_followup", name: "New Lead → Follow-up", description: "Sends a follow-up 24h after a lead is created.", status: "active", trigger: "Lead created", successRate: 0.99 },
  { id: "auto_appointment_confirmation", name: "Appointment → Confirmation", description: "Confirms appointments via SMS.", status: "active", trigger: "Appointment booked", successRate: 1 },
  { id: "auto_customer_onboarding", name: "Customer → Onboarding", description: "Starts onboarding once a deal is won.", status: "paused", trigger: "Deal marked won", successRate: 0.91 },
];

export class MockAutomationProvider implements AutomationProvider {
  readonly key = "mock" as const;

  getStatus() {
    return "MOCK" as const;
  }

  async getAutomations(): Promise<Automation[]> {
    return mockAutomations;
  }

  async triggerAutomation(): Promise<void> {
    // Intentionally a no-op in mock mode — nothing external to actually run.
  }
}
