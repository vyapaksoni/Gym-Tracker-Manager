import { Request, Response, NextFunction } from "express";

export function apiKeyMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers["x-api-key"];
  const expected = process.env["SYNC_API_KEY"];

  if (!expected) {
    req.log.error("SYNC_API_KEY is not configured — rejecting sync request");
    res.status(500).json({ error: "Sync API key is not configured on the server" });
    return;
  }

  if (!key || key !== expected) {
    res.status(401).json({ error: "Missing or invalid API key" });
    return;
  }

  next();
}
