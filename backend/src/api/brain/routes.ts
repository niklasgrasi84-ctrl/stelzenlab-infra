import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { assertBelongsToCallerOrganization, requirePermission } from "../../security/authorize.js";
import { parse } from "../../validation/validate.js";
import { SearchSchema } from "../../validation/search.schema.js";
import { LeadIdParamSchema as IdParamSchema } from "../../validation/crm.schema.js";
import { getBrainProvider } from "../../services/brain/brain.service.js";
import { AppError } from "../../types/errors.js";

export async function brainRoutes(app: App) {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requirePermission("brain.read"));

  app.get("/search", async (request) => {
    const { q } = parse(SearchSchema, request.query);
    return getBrainProvider().search(request.auth!.organization.id, q);
  });

  app.get("/items/:id", async (request) => {
    const { id } = parse(IdParamSchema, request.params);
    const item = await getBrainProvider().getItem(request.auth!.organization.id, id);
    if (!item) throw new AppError("NOT_FOUND", "Knowledge item not found.");
    assertBelongsToCallerOrganization(request, item.organizationId);
    return item;
  });
}
