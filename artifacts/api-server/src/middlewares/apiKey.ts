import { Request, Response, NextFunction } from "express";

export function apiKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers["x-api-key"];
  const expected = process.env["SYNC_API_KEY"];

  if (!expected) {
    req.log.warn("SYNC_API_KEY is not configured — sync endpoint is open");
    next();
    return;
  }

  if (!key || key !== expected) {
    res.status(401).json({ error: "Missing or invalid API key" });
    return;
  }

  next();
}
