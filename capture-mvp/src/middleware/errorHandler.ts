import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      issues: error.issues
    });
    return;
  }

  const statusCode =
    error instanceof HttpError ? error.statusCode : error.name === 'CastError' ? 400 : 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error'
  });
}
