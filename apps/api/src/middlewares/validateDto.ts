import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import type { NextFunction, Request, Response } from "express";

/** Lists nested errors with their full path, e.g. `customer.email`. */
const flatten = (
  errors: ValidationError[],
  parent = "",
): { property: string; constraints: Record<string, string> }[] =>
  errors.flatMap(({ property, constraints, children }) => {
    const path = `${parent}${property}`;
    return [
      ...(constraints ? [{ property: path, constraints }] : []),
      ...flatten(children ?? [], `${path}.`),
    ];
  });

/** Replaces `req.body` with a validated DTO, without fields unknown to it. */
export default function validateDto<T extends object>(
  dtoClass: ClassConstructor<T>,
) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto = plainToInstance(dtoClass, req.body as object);
      const errors = await validate(dto, { whitelist: true });
      if (errors.length > 0) {
        res.status(400).json({
          error: "validation_failed",
          message: "Validation failed",
          errors: flatten(errors),
        });
        return;
      }
      req.body = dto;
      next();
    } catch (error) {
      next(error);
    }
  };
}
