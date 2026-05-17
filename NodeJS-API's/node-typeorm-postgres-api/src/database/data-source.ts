import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.db.host,
  port: env.db.port,
  username: env.db.username,
  password: env.db.password,
  database: env.db.database,
  schema: env.db.schema,
  ssl: env.db.ssl ? { rejectUnauthorized: false } : false,

  entities: ["src/modules/**/*.entity.ts", "dist/modules/**/*.entity.js"],
  migrations: ["src/database/migrations/*.ts", "dist/database/migrations/*.js"],

  synchronize: false,
  logging: env.db.logging
});
