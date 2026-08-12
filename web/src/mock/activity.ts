/**
 * MOCK DATA — demo activity feed shown on Home.
 */
import { hoursAgo, minutesAgo, daysAgo } from "./utils";

export interface ActivityItem {
  id: string;
  label: string;
  createdAt: string;
}

export const mockActivityFeed: ActivityItem[] = [
  { id: "act_1", label: "New lead created — Krüger Bedachungen", createdAt: minutesAgo(52) },
  { id: "act_2", label: "Hermes completed task — qualified 3 missed calls", createdAt: hoursAgo(2) },
  { id: "act_3", label: "Automation executed — Appointment Confirmation", createdAt: hoursAgo(3) },
  { id: "act_4", label: "Project updated — Handwerker AI", createdAt: hoursAgo(9) },
  { id: "act_5", label: "New appointment booked — Malerbetrieb Klein", createdAt: hoursAgo(11) },
  { id: "act_6", label: "Deal moved to Proposal — Tischlerei Hoffmann", createdAt: daysAgo(1) },
];
