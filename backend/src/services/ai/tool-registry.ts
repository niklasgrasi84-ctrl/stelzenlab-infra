import { z, type ZodType } from "zod";
import type { AuthContext, Permission } from "../../types/auth.js";
import { getCRMProvider } from "../crm/crm.service.js";
import { getBrainProvider } from "../brain/brain.service.js";
import { getAutomationProvider } from "../automation/automation.service.js";
import { getInfrastructureProvider } from "../infrastructure/infrastructure.service.js";
import { getBusinessMetrics } from "../business/business.service.js";
import { getProject, createTask } from "../projects/projects.service.js";
import { CreateLeadSchema } from "../../validation/crm.schema.js";
import { TriggerAutomationSchema } from "../../validation/automation.schema.js";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface ToolContext {
  auth: AuthContext;
}

export interface ToolDefinition<Input = unknown, Output = unknown> {
  name: string;
  description: string;
  requiredPermission: Permission;
  riskLevel: RiskLevel;
  /** MEDIUM+ actions that change state generally require this — see section 21/57. */
  requiresConfirmation: boolean;
  inputSchema: ZodType<Input>;
  handler: (args: Input, ctx: ToolContext) => Promise<Output>;
}

const EmptyArgs = z.object({}).strict();
const IdArgs = z.object({ id: z.string().min(1).max(200) }).strict();
const SearchArgs = z.object({ query: z.string().min(1).max(200) }).strict();

/**
 * Every tool Hermes (or any future AI agent) can call. This is the
 * ENTIRE surface — there is deliberately no generic "execute" escape
 * hatch (section 22). Adding a capability means adding an entry here,
 * with an explicit permission, risk level, and schema; nothing can be
 * invoked that isn't listed.
 *
 * Deliberately absent: deleteCustomer, restartServer, executeCommand,
 * or anything else HIGH/CRITICAL risk — those aren't implemented
 * anywhere in this backend yet (see services/infrastructure/types.ts).
 * When they are, they follow this exact pattern with
 * requiresConfirmation: true and a HIGH/CRITICAL riskLevel.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous registry; each entry is concretely typed at its definition site
export const TOOL_REGISTRY: Record<string, ToolDefinition<any, any>> = {
  "crm.getLeads": {
    name: "crm.getLeads",
    description: "List CRM leads for the caller's organization.",
    requiredPermission: "crm.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: EmptyArgs,
    handler: async (_args, ctx) => getCRMProvider().getLeads(ctx.auth.organization.id),
  },
  "crm.getCustomer": {
    name: "crm.getCustomer",
    description: "Look up a single CRM customer by id.",
    requiredPermission: "crm.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: IdArgs,
    handler: async (args, ctx) => getCRMProvider().getCustomer(ctx.auth.organization.id, args.id),
  },
  "crm.createLead": {
    name: "crm.createLead",
    description: "Create a new CRM lead.",
    requiredPermission: "crm.create",
    riskLevel: "MEDIUM",
    requiresConfirmation: true,
    inputSchema: CreateLeadSchema,
    handler: async (args, ctx) => getCRMProvider().createLead(ctx.auth.organization.id, args),
  },
  "brain.search": {
    name: "brain.search",
    description: "Search Company Brain knowledge items.",
    requiredPermission: "brain.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: SearchArgs,
    handler: async (args, ctx) => getBrainProvider().search(ctx.auth.organization.id, args.query),
  },
  "brain.getDocument": {
    name: "brain.getDocument",
    description: "Fetch a single Company Brain document by id.",
    requiredPermission: "brain.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: IdArgs,
    handler: async (args, ctx) => getBrainProvider().getItem(ctx.auth.organization.id, args.id),
  },
  "projects.getProject": {
    name: "projects.getProject",
    description: "Look up a project by id.",
    requiredPermission: "projects.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: IdArgs,
    handler: async (args, ctx) => getProject(ctx.auth.organization.id, args.id),
  },
  "projects.createTask": {
    name: "projects.createTask",
    description: "Create a task on a project.",
    requiredPermission: "projects.create",
    riskLevel: "MEDIUM",
    requiresConfirmation: true,
    inputSchema: z.object({ projectId: z.string().min(1).max(100), title: z.string().min(1).max(300) }).strict(),
    handler: async (args, ctx) => createTask(ctx.auth.organization.id, args.projectId, args.title),
  },
  "automation.getStatus": {
    name: "automation.getStatus",
    description: "List automations and their current status.",
    requiredPermission: "automation.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: EmptyArgs,
    handler: async () => getAutomationProvider().getAutomations(),
  },
  "automation.trigger": {
    name: "automation.trigger",
    description: "Trigger an allowlisted automation workflow.",
    requiredPermission: "automation.trigger",
    riskLevel: "MEDIUM",
    requiresConfirmation: true,
    inputSchema: TriggerAutomationSchema,
    handler: async (args) => {
      await getAutomationProvider().triggerAutomation(args.workflow);
      return { triggered: args.workflow };
    },
  },
  "infrastructure.getStatus": {
    name: "infrastructure.getStatus",
    description: "Get server and service health status.",
    requiredPermission: "infrastructure.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: EmptyArgs,
    handler: async () => {
      const provider = getInfrastructureProvider();
      const [servers, services] = await Promise.all([provider.getServers(), provider.getServices()]);
      return { servers, services };
    },
  },
  "business.getMetrics": {
    name: "business.getMetrics",
    description: "Fetch current business KPIs.",
    requiredPermission: "business.read",
    riskLevel: "LOW",
    requiresConfirmation: false,
    inputSchema: EmptyArgs,
    handler: async () => getBusinessMetrics(),
  },
};
