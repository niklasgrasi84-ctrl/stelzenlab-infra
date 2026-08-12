import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { assertBelongsToCallerOrganization, requirePermission } from "../../security/authorize.js";
import { parse } from "../../validation/validate.js";
import { CreateLeadSchema, LeadIdParamSchema, UpdateLeadSchema } from "../../validation/crm.schema.js";
import { getCRMProvider } from "../../services/crm/crm.service.js";
import { recordAudit } from "../../services/audit/audit.service.js";
import { AppError } from "../../types/errors.js";

export async function crmRoutes(app: App) {
  app.addHook("preHandler", authenticate);

  app.get("/leads", { preHandler: requirePermission("crm.read") }, async (request) => {
    return getCRMProvider().getLeads(request.auth!.organization.id);
  });

  app.get("/customers/:id", { preHandler: requirePermission("crm.read") }, async (request) => {
    const { id } = parse(LeadIdParamSchema, request.params);
    const customer = await getCRMProvider().getCustomer(request.auth!.organization.id, id);
    if (!customer) throw new AppError("NOT_FOUND", "Customer not found.");
    // Defense in depth (section 14): the provider already scopes by
    // organizationId, but a resource-level check that doesn't trust that
    // alone catches the class of bug where a future provider forgets to.
    assertBelongsToCallerOrganization(request, customer.organizationId);
    return customer;
  });

  app.post("/leads", { preHandler: requirePermission("crm.create") }, async (request, reply) => {
    const input = parse(CreateLeadSchema, request.body);
    const auth = request.auth!;
    const lead = await getCRMProvider().createLead(auth.organization.id, input);
    await recordAudit({
      organizationId: auth.organization.id,
      userId: auth.user.id,
      action: "CREATE_LEAD",
      resourceType: "lead",
      resourceId: lead.id,
      success: true,
    });
    return reply.status(201).send(lead);
  });

  app.patch("/leads/:id", { preHandler: requirePermission("crm.update") }, async (request) => {
    const { id } = parse(LeadIdParamSchema, request.params);
    const input = parse(UpdateLeadSchema, request.body);
    const auth = request.auth!;
    const lead = await getCRMProvider().updateLead(auth.organization.id, id, input);
    if (!lead) throw new AppError("NOT_FOUND", "Lead not found.");
    assertBelongsToCallerOrganization(request, lead.organizationId);
    await recordAudit({
      organizationId: auth.organization.id,
      userId: auth.user.id,
      action: "UPDATE_LEAD",
      resourceType: "lead",
      resourceId: lead.id,
      success: true,
    });
    return lead;
  });
}
