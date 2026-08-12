/**
 * MOCK DATA — demo Company Brain contents. Replace via
 * services/brain once COMPANY_BRAIN_URL / Supabase pgvector is connected.
 */
import type { KnowledgeItem } from "@/types";
import { daysAgo } from "./utils";
import { currentMockUser, mockUsers } from "./users";

export const mockKnowledgeItems: KnowledgeItem[] = [
  {
    id: "kb_server_architecture",
    title: "Server Architecture",
    category: "technical_documentation",
    summary: "Overview of production, development, and AI server infrastructure.",
    updatedAt: daysAgo(4),
    authorId: currentMockUser.id,
  },
  {
    id: "kb_sales_process",
    title: "Sales Process",
    category: "sops",
    summary: "How leads move from first contact to signed customer.",
    updatedAt: daysAgo(9),
    authorId: mockUsers[1].id,
  },
  {
    id: "kb_handwerker_ai",
    title: "Handwerker AI",
    category: "projects",
    summary: "Product overview, positioning, and roadmap for the core AI phone agent.",
    updatedAt: daysAgo(2),
    authorId: currentMockUser.id,
  },
  {
    id: "kb_brand_guide",
    title: "Stelzen Lab Brand Guide",
    category: "company_information",
    summary: "Voice, tone, and visual identity guidelines.",
    updatedAt: daysAgo(30),
    authorId: currentMockUser.id,
  },
  {
    id: "kb_crm_docs",
    title: "CRM Documentation",
    category: "documents",
    summary: "Pipeline stages, field definitions, and CRM conventions.",
    updatedAt: daysAgo(12),
    authorId: mockUsers[1].id,
  },
  {
    id: "kb_ai_infrastructure",
    title: "AI Infrastructure",
    category: "technical_documentation",
    summary: "Model providers, memory system, and the future Hermes tool router.",
    updatedAt: daysAgo(1),
    authorId: currentMockUser.id,
  },
  {
    id: "kb_onboarding_sop",
    title: "Customer Onboarding SOP",
    category: "sops",
    summary: "Step-by-step checklist for onboarding a new trade business.",
    updatedAt: daysAgo(15),
    authorId: mockUsers[1].id,
  },
  {
    id: "kb_ai_memory_notes",
    title: "Hermes Memory Notes",
    category: "ai_memory",
    summary: "Learnings and conventions Hermes should remember across conversations.",
    updatedAt: daysAgo(3),
    authorId: currentMockUser.id,
  },
];

export const recentKnowledgeSearches = [
  "Server Architecture",
  "Sales Process",
  "Handwerker AI",
  "Stelzen Lab Brand Guide",
  "CRM Documentation",
  "AI Infrastructure",
];
