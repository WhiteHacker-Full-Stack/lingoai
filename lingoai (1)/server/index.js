import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import { prisma } from "./lib/prisma.js";
import { authenticateRequest, createToken, generateSpecialId, requireAdmin, serializeUser } from "./lib/auth.js";

const app = express();
const port = Number(process.env.PORT || 4000);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:3000";

app.use(cors({
  origin: clientOrigin,
}));
app.use(express.json({ limit: "10mb" }));

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

function validateRegistrationBody(body) {
  const requiredFields = [
    "email",
    "password",
    "firstName",
    "lastName",
    "username",
    "age",
    "level",
    "phoneNumber",
  ];

  for (const field of requiredFields) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }

  if (!isValidEmail(body.email)) {
    return "Please provide a valid email address.";
  }

  if (String(body.password).length < 8) {
    return "Password must be at least 8 characters.";
  }

  const age = Number(body.age);
  if (!Number.isInteger(age) || age < 1) {
    return "Age must be a valid number.";
  }

  return null;
}

function serializeLearningContent(item) {
  return item;
}

function validateLearningContentBody(body) {
  const requiredFields = ["moduleId", "title", "transcript", "audioUrl", "level"];
  for (const field of requiredFields) {
    if (!String(body[field] || "").trim()) {
      return `${field} is required.`;
    }
  }

  try {
    new URL(String(body.audioUrl));
  } catch {
    return "audioUrl must be a valid URL.";
  }

  return null;
}

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const userCount = await prisma.user.count();
    res.json({
      ok: true,
      database: "connected",
      userCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(500).json({
      ok: false,
      database: "disconnected",
    });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const validationError = validateRegistrationBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const email = String(req.body.email).trim().toLowerCase();
    const username = String(req.body.username).trim();
    const age = Number(req.body.age);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
        ],
      },
    });

    if (existingUser) {
      return res.status(409).json({
        error: existingUser.email === email
          ? "An account with that email already exists."
          : "That username is already taken.",
      });
    }

    const hashedPassword = await bcrypt.hash(String(req.body.password), 12);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: String(req.body.firstName).trim(),
        lastName: String(req.body.lastName).trim(),
        username,
        age,
        level: String(req.body.level).trim(),
        phoneNumber: String(req.body.phoneNumber).trim(),
      },
    });

    return res.status(201).json({
      token: createToken(user),
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return res.status(500).json({ error: "Unable to register right now." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    return res.json({
      token: createToken(user),
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ error: "Unable to sign in right now." });
  }
});

app.get("/api/auth/me", authenticateRequest, async (req, res) => {
  return res.json({ user: req.user });
});

app.get("/api/users/me", authenticateRequest, async (req, res) => {
  return res.json({ user: req.user });
});

app.post("/api/progress", authenticateRequest, async (req, res) => {
  try {
    const moduleId = String(req.body.moduleId || "").trim();
    const score = Number(req.body.score);

    if (!moduleId) {
      return res.status(400).json({ error: "moduleId is required." });
    }

    if (!Number.isFinite(score)) {
      return res.status(400).json({ error: "score must be a valid number." });
    }

    const progress = await prisma.progress.create({
      data: {
        moduleId,
        score,
        userId: req.user.id,
      },
    });

    return res.status(201).json({ progress });
  } catch (error) {
    console.error("Saving progress failed:", error);
    return res.status(500).json({ error: "Unable to save progress." });
  }
});

app.get("/api/learning-content", authenticateRequest, async (req, res) => {
  try {
    const moduleId = String(req.query.moduleId || "").trim();
    const level = String(req.query.level || "").trim();

    if (!moduleId || !level) {
      return res.status(400).json({ error: "moduleId and level are required." });
    }

    const items = await prisma.learningContent.findMany({
      where: {
        moduleId,
        level,
        isActive: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return res.json({ items: items.map(serializeLearningContent) });
  } catch (error) {
    console.error("Fetching learning content failed:", error);
    return res.status(500).json({ error: "Unable to load learning content." });
  }
});

app.get("/api/admin/users", authenticateRequest, requireAdmin, async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.json({ users: users.map(serializeUser) });
  } catch (error) {
    console.error("Fetching users failed:", error);
    return res.status(500).json({ error: "Unable to fetch users." });
  }
});

app.get("/api/admin/learning-content", authenticateRequest, requireAdmin, async (_req, res) => {
  try {
    const items = await prisma.learningContent.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.json({ items: items.map(serializeLearningContent) });
  } catch (error) {
    console.error("Fetching admin learning content failed:", error);
    return res.status(500).json({ error: "Unable to fetch learning content." });
  }
});

app.post("/api/admin/learning-content", authenticateRequest, requireAdmin, async (req, res) => {
  try {
    const validationError = validateLearningContentBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const item = await prisma.learningContent.create({
      data: {
        moduleId: String(req.body.moduleId).trim(),
        title: String(req.body.title).trim(),
        instructions: req.body.instructions ? String(req.body.instructions).trim() : null,
        transcript: String(req.body.transcript).trim(),
        explanation: req.body.explanation ? String(req.body.explanation).trim() : null,
        audioUrl: String(req.body.audioUrl).trim(),
        level: String(req.body.level).trim(),
        isActive: req.body.isActive !== false,
      },
    });

    return res.status(201).json({ item: serializeLearningContent(item) });
  } catch (error) {
    console.error("Creating learning content failed:", error);
    return res.status(500).json({ error: "Unable to create learning content." });
  }
});

app.patch("/api/admin/users/:userId/verify", authenticateRequest, requireAdmin, async (req, res) => {
  try {
    const isVerified = Boolean(req.body.isVerified);
    const updateData = isVerified
      ? {
          isVerified: true,
          specialId: req.body.specialId || await generateSpecialId(),
        }
      : {
          isVerified: false,
          specialId: null,
          subscriptionStatus: "none",
          subscriptionExpiry: null,
        };

    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: updateData,
    });

    return res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error("Verification update failed:", error);
    return res.status(500).json({ error: "Unable to update verification." });
  }
});

app.patch("/api/admin/users/:userId/subscription", authenticateRequest, requireAdmin, async (req, res) => {
  try {
    const status = req.body.status === "active" ? "active" : "none";
    const targetUser = await prisma.user.findUnique({
      where: { id: req.params.userId },
    });

    if (!targetUser) {
      return res.status(404).json({ error: "User not found." });
    }

    if (status === "active" && !targetUser.isVerified) {
      return res.status(400).json({ error: "User must be verified before activating a subscription." });
    }

    const subscriptionExpiry = status === "active"
      ? new Date(Date.now() + (30 * 24 * 60 * 60 * 1000))
      : null;

    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: {
        subscriptionStatus: status,
        subscriptionExpiry,
      },
    });

    return res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error("Subscription update failed:", error);
    return res.status(500).json({ error: "Unable to update subscription." });
  }
});

app.delete("/api/admin/users/:userId", authenticateRequest, requireAdmin, async (req, res) => {
  try {
    await prisma.user.delete({
      where: { id: req.params.userId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Deleting user failed:", error);
    return res.status(500).json({ error: "Unable to delete user." });
  }
});

app.delete("/api/admin/learning-content/:contentId", authenticateRequest, requireAdmin, async (req, res) => {
  try {
    await prisma.learningContent.delete({
      where: { id: req.params.contentId },
    });

    return res.status(204).send();
  } catch (error) {
    console.error("Deleting learning content failed:", error);
    return res.status(500).json({ error: "Unable to delete learning content." });
  }
});

app.listen(port, () => {
  console.log(`LingoAI backend running on http://localhost:${port}`);
});
