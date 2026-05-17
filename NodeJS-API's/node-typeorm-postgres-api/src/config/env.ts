import dotenv from "dotenv";

dotenv.config();

const required = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",

  db: {
    host: required("DB_HOST", "localhost"),
    port: Number(required("DB_PORT", "5432")),
    username: required("DB_USERNAME", "postgres"),
    password: required("DB_PASSWORD", "postgres"),
    database: required("DB_NAME", "node_typeorm_db"),
    schema: process.env.DB_SCHEMA || "public",
    ssl: process.env.DB_SSL === "true",
    logging: process.env.DB_LOGGING === "true"
  }
};
