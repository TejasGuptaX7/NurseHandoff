const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  await prisma.patient.createMany({
    data: [
      { name: "Margaret Thompson", age: 72, room: "204", bed: "A", diagnosis: "Post-hip replacement recovery", physician: "Dr. Patel", allergies: "Penicillin, Sulfa", codeStatus: "Full Code" },
      { name: "James Rivera", age: 58, room: "207", bed: "B", diagnosis: "CHF exacerbation", physician: "Dr. Nguyen", allergies: "None known", codeStatus: "DNR" },
      { name: "Sarah Chen", age: 34, room: "210", bed: "A", diagnosis: "Post-appendectomy (day 2)", physician: "Dr. Williams", allergies: "Latex", codeStatus: "Full Code" },
      { name: "Robert Williams", age: 81, room: "212", bed: "A", diagnosis: "Pneumonia", physician: "Dr. Patel", allergies: "Morphine, Aspirin", codeStatus: "DNR/DNI" },
      { name: "Lisa Park", age: 45, room: "215", bed: "B", diagnosis: "DKA management", physician: "Dr. Santos", allergies: "None known", codeStatus: "Full Code" },
    ],
  });
  console.log("seeded patients");
}

main().catch(console.error).finally(() => prisma.$disconnect());