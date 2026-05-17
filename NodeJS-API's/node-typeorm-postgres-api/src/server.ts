import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { AppDataSource } from "./database/data-source";

const startServer = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    logger.info("PostgreSQL connection initialized successfully");

    app.listen(env.port, () => {
      logger.info(`Server running on port ${env.port}`);
      logger.info(`Health check: http://localhost:${env.port}/health`);
    });
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

void startServer();
