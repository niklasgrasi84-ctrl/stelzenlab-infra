// Domain models shared across services/providers/API layer. Every
// record that belongs to a tenant carries organizationId — see
// docs/security.md "Organization Isolation".

export type PipelineStage = "new" | "contacted" | "interested" | "appointment" | "proposal" | "customer" | "lost";

export interface Lead {
  id: string;
  organizationId: string;
  name: string;
  company: string;
  email?: string;
  phone?: string;
  stage: PipelineStage;
  value: number;
  currency: string;
  lastContactAt?: string;
  nextAction?: string;
}

export interface Customer {
  id: string;
  organizationId: string;
  name: string;
  company: string;
  contactEmail?: string;
  status: "active" | "at_risk" | "churned";
  revenue: number;
  currency: string;
}

export interface Deal {
  id: string;
  organizationId: string;
  title: string;
  leadId?: string;
  stage: PipelineStage;
  value: number;
  currency: string;
}

export type ProjectStatus = "planning" | "active" | "exploration" | "paused" | "done";

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
  dueAt?: string;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  tasks: ProjectTask[];
}

export type AutomationStatus = "active" | "paused" | "error" | "not_configured";

export interface Automation {
  id: string;
  name: string;
  description: string;
  status: AutomationStatus;
  trigger: string;
  lastRunAt?: string;
  successRate?: number;
}

export type KnowledgeCategory =
  | "knowledge"
  | "documents"
  | "sops"
  | "projects"
  | "company_information"
  | "technical_documentation"
  | "ai_memory";

export interface KnowledgeItem {
  id: string;
  organizationId: string;
  title: string;
  category: KnowledgeCategory;
  summary?: string;
  updatedAt: string;
}

export interface BusinessMetric {
  key: string;
  label: string;
  value: number;
  unit: "currency" | "percent" | "count";
  currency?: string;
  changePct?: number;
}

export type ServiceHealth = "healthy" | "degraded" | "down" | "unknown";

export interface InfraServer {
  id: string;
  name: string;
  environment: "production" | "development" | "ai";
  status: IntegrationLikeStatus;
}

export interface InfraService {
  id: string;
  name: string;
  serverId: string;
  health: ServiceHealth;
  status: IntegrationLikeStatus;
}

// Infra items report the same 5-state vocabulary as integrations
// (see types/integration.ts) without importing it, to keep this file
// dependency-free for consumers that only need domain shapes.
type IntegrationLikeStatus = "CONNECTED" | "DISCONNECTED" | "NOT_CONFIGURED" | "ERROR" | "MOCK";

export type MessageRole = "user" | "assistant" | "system" | "tool";

export interface AIMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}
