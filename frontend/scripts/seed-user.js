const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const {
    SEED_USER_EMAIL: email,
    SEED_USER_USERNAME: username,
    SEED_USER_PASSWORD: password,
  } = process.env;

  if (!email || !username || !password) {
    throw new Error("Set SEED_USER_EMAIL, SEED_USER_USERNAME and SEED_USER_PASSWORD first");
  }

  // Check if user already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("✅ User already exists:", existing.email);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      username,
      password: hashedPassword,
      accountType: "Editor",
      active: true,
    },
  });

  console.log("✅ User created successfully!");
  console.log(`   Email: ${user.email}`);
  console.log(`   Username: ${user.username}`);
  console.log(`   Account Type: ${user.accountType}`);
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
