import type { NextFunction, Request, Response } from "express";

/** Sends the result as JSON and passes any error to the error middleware. */
export const respond =
  (load: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.json(await load(req, res));
    } catch (error) {
      next(error);
    }
  };
