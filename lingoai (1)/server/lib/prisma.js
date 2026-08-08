import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

const databaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
const adapter = globalThis.__lingoaiAdapter ?? new PrismaLibSql({
  url: databaseUrl,
});

export const prisma = globalThis.__lingoaiPrisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalThis.__lingoaiAdapter = adapter;
  globalThis.__lingoaiPrisma = prisma;
}
