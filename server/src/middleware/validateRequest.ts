import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';

interface ValidationSchemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

export interface ValidatedRequestData {
  params?: unknown;
  query?: unknown;
  body?: unknown;
}

export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated: ValidatedRequestData = {};

      if (schemas.params) {
        const parsedParams = schemas.params.parse(req.params);
        validated.params = parsedParams;
        req.params = parsedParams;
      }

      if (schemas.query) {
        const parsedQuery = schemas.query.parse(req.query);
        validated.query = parsedQuery;
        req.query = parsedQuery;
      }

      if (schemas.body) {
        const parsedBody = schemas.body.parse(req.body);
        validated.body = parsedBody;
        req.body = parsedBody;
      }

      res.locals.validated = validated;
      next();
    } catch (error) {
      next(error);
    }
  };
}
