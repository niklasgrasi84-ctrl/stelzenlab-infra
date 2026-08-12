import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./logging/logger.js";

async function main() {
  const app = await buildApp();

  try {
    await app.listen({ port: env.port, host: "0.0.0.0" });
    logger.info(
      { port: env.port, mockMode: env.mockMode, nodeEnv: env.nodeEnv },
      "stelzenlab-os backend started"
    );
  } catch (err) {
    logger.error({ err }, "failed to start server");
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "shutting down");
    try {
      await app.close();
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "error during shutdown");
      process.exit(1);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void main();
