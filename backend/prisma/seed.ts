import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const events = [
  {
    title: "Poster Making",
    subtitle: "Create Visual Impact",
    description:
      "Express your creativity through visual art. Design and create posters on cultural and literary themes for SAHITYAM 2027.",
    image: "/PosterMaking.jpg",
    registrationFee: 200,
    prizeAmount: "7,000",
    rules: [
      "Open to all registered participants of SAHITYAM 2027.",
      "Individual event - one participant per poster.",
      "Theme will be announced on the spot.",
      "The decision of the judges will be final and binding.",
    ],
  },
  {
    title: "Debate Competition",
    subtitle: "Voice of Reason",
    description:
      "Sharpen your arguments and showcase your oratory skills in a battle of wit, logic, and persuasion.",
    image: "/DebateCompetition.jpg",
    registrationFee: 250,
    prizeAmount: "10,000",
    rules: [
      "Open to all registered participants of SAHITYAM 2027.",
      "Each speaker gets 4 minutes for opening remarks and 1 minute for rebuttal.",
      "The decision of the judges will be final and binding.",
    ],
  },
  {
    title: "Chai aur Kalam",
    subtitle: "Poetry & Storytelling",
    description:
      "An intimate literary session celebrating poetry, shayari, and original storytelling over warm conversations.",
    image: "/Chai aur Kalam.jpg",
    registrationFee: 150,
    prizeAmount: "5,000",
    rules: [
      "Open to all registered participants of SAHITYAM 2027.",
      "Pieces must be original; maximum duration 5 minutes.",
      "The decision of the judges will be final and binding.",
    ],
  },
];

async function main() {
  console.log("Seeding SAHITYAM 2027 test database...");

  // Clear existing registrations & events
  await prisma.registration.deleteMany();
  await prisma.event.deleteMany();

  // Create 3 sample events
  for (const event of events) {
    await prisma.event.create({ data: event });
    console.log(`Created event: ${event.title}`);
  }

  // Create/update test Admin user
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sahityam.in" },
    update: { role: "ADMIN" },
    create: {
      name: "Sahityam Admin",
      username: "sahityam_admin",
      email: "admin@sahityam.in",
      password: adminPassword,
      mobileNumber: "9876543210",
      role: "ADMIN",
    },
  });
  console.log(`Admin ready: ${admin.email} (password: Admin@123)`);

  // Create/update 1 sample Campus Ambassador for quick referral testing
  const ambassador = await prisma.campusAmbassador.upsert({
    where: { referralCode: "SAH27-CGC-1001" },
    update: {},
    create: {
      name: "Test Ambassador",
      email: "ambassador@cgcuniversity.in",
      mobileNumber: "9876500001",
      college: "CGC University",
      referralCode: "SAH27-CGC-1001",
    },
  });
  console.log(
    `Sample Campus Ambassador ready: ${ambassador.referralCode} (${ambassador.college})`
  );

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
