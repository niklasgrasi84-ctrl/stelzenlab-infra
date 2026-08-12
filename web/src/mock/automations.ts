/**
 * MOCK DATA — demo automations. Replace via services/automation once n8n
 * is connected (N8N_API_URL / N8N_API_KEY).
 */
import type { Automation } from "@/types";
import { hoursAgo } from "./utils";

export const mockAutomations: Automation[] = [
  {
    id: "auto_missed_call",
    name: "Missed Call → AI Qualification → CRM Lead",
    description: "Hermes calls back missed numbers, qualifies the caller, and creates a CRM lead automatically.",
    status: "active",
    trigger: "Missed call on customer line",
    lastRunAt: hoursAgo(2),
    successRate: 0.97,
    runsLast30d: 142,
  },
  {
    id: "auto_new_lead_followup",
    name: "New Lead → Follow-up",
    description: "Sends a personalized follow-up message 24h after a new lead enters the pipeline.",
    status: "active",
    trigger: "Lead created",
    lastRunAt: hoursAgo(5),
    successRate: 0.99,
    runsLast30d: 88,
  },
  {
    id: "auto_appointment_confirmation",
    name: "Appointment → Confirmation",
    description: "Confirms booked appointments via SMS and adds a calendar reminder.",
    status: "active",
    trigger: "Appointment booked",
    lastRunAt: hoursAgo(1),
    successRate: 1,
    runsLast30d: 34,
  },
  {
    id: "auto_customer_onboarding",
    name: "Customer → Onboarding",
    description: "Kicks off the onboarding sequence once a lead converts to a paying customer.",
    status: "paused",
    trigger: "Deal marked won",
    lastRunAt: hoursAgo(30),
    successRate: 0.91,
    runsLast30d: 6,
  },
  {
    id: "auto_invoice_reminder",
    name: "Invoice → Payment Reminder",
    description: "Sends a friendly reminder for invoices overdue by more than 7 days.",
    status: "not_configured",
    trigger: "Invoice overdue",
    runsLast30d: 0,
  },
];
