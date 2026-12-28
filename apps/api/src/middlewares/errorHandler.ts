import type { ErrorRequestHandler } from "express";
import { HttpError } from "../lib/httpError";

// Express recognises error middleware by its four parameters.
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof HttpError) {
    res
      .status(error.status)
      .json({ error: error.code, message: error.message });
    return;
  }
  // express.json() and the router mark client mistakes with a 4xx status.
  if (error?.status >= 400 && error?.status < 500) {
    res
      .status(error.status)
      .json({ error: "bad_request", message: "The request is malformed." });
    return;
  }
  console.error("[api] unhandled error:", error);
  res
    .status(500)
    .json({ error: "server_error", message: "Something went wrong." });
};
