import { integrationAvailability } from "../../config/env.js";
import { infrastructureClient } from "../../integrations/infrastructure/infrastructure.client.js";
import type { InfraServer, InfraService } from "../../types/domain.js";
import type { InfrastructureProvider } from "./types.js";

export class InfraApiProvider implements InfrastructureProvider {
  readonly key = "infra-api" as const;

  getStatus() {
    return integrationAvailability.infrastructure ? ("CONNECTED" as const) : ("NOT_CONFIGURED" as const);
  }

  getServers(): Promise<InfraServer[]> {
    return infrastructureClient.getServers<InfraServer[]>();
  }

  getServices(): Promise<InfraService[]> {
    return infrastructureClient.getServices<InfraService[]>();
  }
}
