import "dotenv/config";
import { createClient } from "@libsql/client";

const databaseUrl = process.env.DATABASE_URL || "file:/Users/whitehacker/Desktop/LingoAI/lingoai-app/prisma/dev.db";

const client = createClient({
  url: databaseUrl,
});

const statements = [
  `
    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "email" TEXT NOT NULL,
      "password" TEXT NOT NULL,
      "firstName" TEXT NOT NULL,
      "lastName" TEXT NOT NULL,
      "username" TEXT NOT NULL,
      "age" INTEGER NOT NULL,
      "level" TEXT NOT NULL,
      "phoneNumber" TEXT NOT NULL,
      "isVerified" INTEGER NOT NULL DEFAULT 0,
      "specialId" TEXT,
      "subscriptionStatus" TEXT NOT NULL DEFAULT 'none',
      "subscriptionExpiry" DATETIME,
      "role" TEXT NOT NULL DEFAULT 'user',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username")`,
  `
    CREATE TABLE IF NOT EXISTS "Progress" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "moduleId" TEXT NOT NULL,
      "score" REAL NOT NULL,
      "completedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "userId" TEXT NOT NULL,
      CONSTRAINT "Progress_userId_fkey"
        FOREIGN KEY ("userId")
        REFERENCES "User" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    )
  `,
  `CREATE INDEX IF NOT EXISTS "Progress_userId_completedAt_idx" ON "Progress"("userId", "completedAt")`,
  `
    CREATE TABLE IF NOT EXISTS "LearningContent" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "moduleId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "instructions" TEXT,
      "transcript" TEXT NOT NULL,
      "explanation" TEXT,
      "audioUrl" TEXT NOT NULL,
      "level" TEXT NOT NULL,
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `,
  `CREATE INDEX IF NOT EXISTS "LearningContent_moduleId_level_isActive_idx" ON "LearningContent"("moduleId", "level", "isActive")`,
];

async function main() {
  for (const statement of statements) {
    await client.execute(statement);
  }

  console.log(`Database ready at ${databaseUrl}`);
}

main()
  .catch((error) => {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await client.close();
  });
