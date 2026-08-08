import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

function getArgument(name) {
  const prefixed = `--${name}=`;
  const directMatch = process.argv.find((arg) => arg.startsWith(prefixed));
  if (directMatch) {
    return directMatch.slice(prefixed.length);
  }

  const argIndex = process.argv.findIndex((arg) => arg === `--${name}`);
  if (argIndex >= 0) {
    return process.argv[argIndex + 1];
  }

  return undefined;
}

async function main() {
  const email = getArgument("email");
  const password = getArgument("password");
  const firstName = getArgument("firstName") || "Admin";
  const lastName = getArgument("lastName") || "User";
  const username = getArgument("username") || "admin";
  const level = getArgument("level") || "Advanced";
  const phoneNumber = getArgument("phone") || "N/A";
  const age = Number(getArgument("age") || 18);

  if (!email || !password) {
    console.error("Usage: npm run create-admin -- --email admin@example.com --password 'strong-password'");
    process.exit(1);
  }

  if (password.length < 12) {
    console.error("Choose an admin password with at least 12 characters.");
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: { email: email.trim().toLowerCase() },
    update: {
      password: hashedPassword,
      role: "admin",
      isVerified: true,
      subscriptionStatus: "active",
      subscriptionExpiry: new Date(Date.now() + (365 * 24 * 60 * 60 * 1000)),
      firstName,
      lastName,
      username,
      age,
      level,
      phoneNumber,
    },
    create: {
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: "admin",
      isVerified: true,
      subscriptionStatus: "active",
      subscriptionExpiry: new Date(Date.now() + (365 * 24 * 60 * 60 * 1000)),
      firstName,
      lastName,
      username,
      age,
      level,
      phoneNumber,
    },
  });

  console.log(`Admin ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error("Failed to create admin:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
