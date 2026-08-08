import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma.js";

const DEFAULT_JWT_SECRET = "lingoai-dev-secret-change-me";

export function getJwtSecret() {
  return process.env.JWT_SECRET || DEFAULT_JWT_SECRET;
}

export function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: "7d" },
  );
}

export async function generateSpecialId() {
  while (true) {
    const specialId = `Lingo-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const existingUser = await prisma.user.findFirst({
      where: { specialId },
      select: { id: true },
    });

    if (!existingUser) {
      return specialId;
    }
  }
}

export function serializeUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
}

export async function authenticateRequest(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      return res.status(401).json({ error: "Session is no longer valid." });
    }

    req.user = serializeUser(user);
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }

  return next();
}
