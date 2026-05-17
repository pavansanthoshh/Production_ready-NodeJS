import { Request, Response, NextFunction } from "express";
import { QueryFailedError } from "typeorm";
import { AppError } from "../errors/AppError";
import { logger } from "../../config/logger";

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message
    });
  }

  if (error instanceof QueryFailedError) {
    logger.error("Database query failed", error.message);

    return res.status(400).json({
      success: false,
      message: "Database operation failed"
    });
  }

  logger.error("Unhandled error", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};
