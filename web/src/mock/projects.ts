/**
 * MOCK DATA — demo projects. Will move to Supabase once connected.
 */
import type { Project } from "@/types";
import { daysAgo, daysFromNow, hoursAgo } from "./utils";
import { currentMockUser, mockUsers } from "./users";

export const mockProjects: Project[] = [
  {
    id: "proj_handwerker_ai",
    name: "Handwerker AI",
    description:
      "AI phone agent that qualifies missed calls for trade businesses and pushes leads straight into the CRM.",
    status: "active",
    ownerId: currentMockUser.id,
    tags: ["ai", "voice", "core-product"],
    tasks: [
      { id: "t1", title: "Tune call-qualification prompt for SHK vertical", done: true },
      { id: "t2", title: "Add appointment-confirmation automation", done: true },
      { id: "t3", title: "Roll out to 5 pilot customers", done: false, dueAt: daysFromNow(4) },
      { id: "t4", title: "Set up call-quality monitoring dashboard", done: false },
    ],
    notes: [
      {
        id: "n1",
        authorId: mockUsers[1].id,
        body: "Pilot customers are responding well to the confirmation SMS follow-up.",
        createdAt: daysAgo(2),
      },
    ],
    activity: [
      { id: "a1", label: "Automation \"Missed Call → AI Qualification\" updated", createdAt: hoursAgo(9) },
      { id: "a2", label: "New pilot customer onboarded", createdAt: daysAgo(1) },
    ],
    relatedAutomationIds: ["auto_missed_call", "auto_appointment_confirmation"],
    relatedCrmIds: ["cust_gartenbau_neumann", "cust_dachdecker_vogel"],
    aiContext: "Primary revenue product. Hermes should prioritize CRM and call-quality context for this project.",
    createdAt: daysAgo(180),
    updatedAt: hoursAgo(9),
  },
  {
    id: "proj_stelzen_lab_os",
    name: "Stelzen Lab OS",
    description: "The internal company operating system — this app.",
    status: "active",
    ownerId: currentMockUser.id,
    tags: ["internal", "infra"],
    tasks: [
      { id: "t1", title: "Ship app shell + navigation", done: true },
      { id: "t2", title: "Wire up Integration Center", done: true },
      { id: "t3", title: "Connect Supabase Auth", done: false },
      { id: "t4", title: "Connect Hermes for real", done: false },
    ],
    notes: [],
    activity: [{ id: "a1", label: "Design system finalized", createdAt: daysAgo(3) }],
    relatedAutomationIds: [],
    relatedCrmIds: [],
    aiContext: "Meta-project: the OS itself. Low priority for customer-facing AI context.",
    createdAt: daysAgo(20),
    updatedAt: daysAgo(1),
  },
  {
    id: "proj_company_brain",
    name: "Company Brain",
    description: "Central knowledge base and vector memory for the whole company, feeding Hermes.",
    status: "planning",
    ownerId: mockUsers[1].id,
    tags: ["knowledge", "ai"],
    tasks: [
      { id: "t1", title: "Define knowledge categories", done: true },
      { id: "t2", title: "Design pgvector schema", done: false },
      { id: "t3", title: "Migrate SOPs from Notion", done: false },
    ],
    notes: [],
    activity: [{ id: "a1", label: "Category structure agreed", createdAt: daysAgo(5) }],
    relatedAutomationIds: [],
    relatedCrmIds: [],
    aiContext: "Will become Hermes' long-term memory store once Supabase + pgvector is live.",
    createdAt: daysAgo(30),
    updatedAt: daysAgo(5),
  },
  {
    id: "proj_callisto",
    name: "Callisto",
    description: "Exploratory concept — outbound AI voice agent for lead reactivation.",
    status: "exploration",
    ownerId: mockUsers[1].id,
    tags: ["exploration", "voice"],
    tasks: [{ id: "t1", title: "Validate outbound calling compliance (DE)", done: false }],
    notes: [],
    activity: [{ id: "a1", label: "Initial concept notes added", createdAt: daysAgo(10) }],
    relatedAutomationIds: [],
    relatedCrmIds: [],
    createdAt: daysAgo(12),
    updatedAt: daysAgo(10),
  },
];
