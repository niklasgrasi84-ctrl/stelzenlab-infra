/**
 * MOCK DATA — demo notification feed.
 */
import type { AppNotification } from "@/types";
import { hoursAgo, minutesAgo } from "./utils";

export const mockNotifications: AppNotification[] = [
  {
    id: "notif_1",
    kind: "crm_lead",
    title: "New CRM lead",
    body: "Krüger Bedachungen just came in via the website.",
    createdAt: minutesAgo(20),
    read: false,
    href: "/crm",
  },
  {
    id: "notif_2",
    kind: "ai_task",
    title: "Hermes completed a task",
    body: "Qualified 3 missed calls and created leads.",
    createdAt: hoursAgo(2),
    read: false,
    href: "/hermes",
  },
  {
    id: "notif_3",
    kind: "appointment",
    title: "New appointment booked",
    body: "Malerbetrieb Klein — Thursday 14:00.",
    createdAt: hoursAgo(5),
    read: true,
    href: "/crm",
  },
  {
    id: "notif_4",
    kind: "automation_failed",
    title: "Automation needs attention",
    body: "\"Customer → Onboarding\" is paused.",
    createdAt: hoursAgo(9),
    read: true,
    href: "/automations",
  },
  {
    id: "notif_5",
    kind: "infrastructure_warning",
    title: "Infrastructure not configured",
    body: "Connect the Infrastructure API to see live server status.",
    createdAt: hoursAgo(26),
    read: true,
    href: "/infrastructure",
  },
];
