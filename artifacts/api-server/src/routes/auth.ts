import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq, or } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  authUserMiddleware,
  type AuthRequest,
} from "../middlewares/authUser";
import type { Request, Response } from "express";

const router: IRouter = Router();
const JWT_SECRET = process.env["JWT_SECRET"] ?? "energyfitness-dev-secret";
const JWT_EXPIRES_IN = "30d";
const BCRYPT_ROUNDS = 12;

function makeToken(userId: string, email: string, fullName: string): string {
  return jwt.sign({ userId, email, fullName }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

// POST /api/auth/signup
router.post("/signup", async (req: Request, res: Response) => {
  const { fullName, email, phone, password } = req.body as {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
  };

  if (!fullName?.trim() || !email?.trim() || !password?.trim()) {
    res
      .status(400)
      .json({ error: "Full name, email and password are required" });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Invalid email address" });
    return;
  }
  if (password.length < 6) {
    res
      .status(400)
      .json({ error: "Password must be at least 6 characters" });
    return;
  }

  try {
    const existing = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase().trim()));

    if (existing.length > 0) {
      res
        .status(409)
        .json({ error: "An account with this email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const id = crypto.randomUUID();
    const joinDate = new Date().toISOString().split("T")[0]!;

    await db.insert(usersTable).values({
      id,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() ?? "",
      passwordHash,
      joinDate,
    });

    const user = {
      id,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() ?? "",
      joinDate,
    };

    res.status(201).json({ token: makeToken(id, user.email, user.fullName), user });
  } catch (err) {
    req.log.error({ err }, "Signup error");
    res.status(500).json({ error: "Signup failed. Please try again." });
  }
});

// POST /api/auth/signin
router.post("/signin", async (req: Request, res: Response) => {
  const { emailOrPhone, password } = req.body as {
    emailOrPhone?: string;
    password?: string;
  };

  if (!emailOrPhone?.trim() || !password?.trim()) {
    res
      .status(400)
      .json({ error: "Email/phone and password are required" });
    return;
  }

  try {
    const identifier = emailOrPhone.trim();
    const users = await db
      .select()
      .from(usersTable)
      .where(
        or(
          eq(usersTable.email, identifier.toLowerCase()),
          eq(usersTable.phone, identifier),
        ),
      );

    if (users.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const u = users[0]!;
    const valid = await bcrypt.compare(password, u.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const user = {
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      joinDate: u.joinDate,
    };

    res.json({ token: makeToken(u.id, u.email, u.fullName), user });
  } catch (err) {
    req.log.error({ err }, "Signin error");
    res.status(500).json({ error: "Sign in failed. Please try again." });
  }
});

// GET /api/auth/me
router.get("/me", authUserMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const users = await db
      .select({
        id: usersTable.id,
        fullName: usersTable.fullName,
        email: usersTable.email,
        phone: usersTable.phone,
        joinDate: usersTable.joinDate,
      })
      .from(usersTable)
      .where(eq(usersTable.id, req.userId!));

    if (users.length === 0) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user: users[0]! });
  } catch (err) {
    req.log.error({ err }, "Get me error");
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// PUT /api/auth/profile
router.put("/profile", authUserMiddleware, async (req: AuthRequest, res: Response) => {
  const { fullName, phone } = req.body as {
    fullName?: string;
    phone?: string;
  };

  if (!fullName?.trim()) {
    res.status(400).json({ error: "Full name is required" });
    return;
  }

  try {
    await db
      .update(usersTable)
      .set({
        fullName: fullName.trim(),
        phone: phone?.trim() ?? "",
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, req.userId!));

    const users = await db
      .select({
        id: usersTable.id,
        fullName: usersTable.fullName,
        email: usersTable.email,
        phone: usersTable.phone,
        joinDate: usersTable.joinDate,
      })
      .from(usersTable)
      .where(eq(usersTable.id, req.userId!));

    res.json({ user: users[0]! });
  } catch (err) {
    req.log.error({ err }, "Update profile error");
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
