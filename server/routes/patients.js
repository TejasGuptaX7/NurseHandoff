const express = require("express");
const { PrismaClient } = require("@prisma/client");
const router = express.Router();
const prisma = new PrismaClient();

router.get("/", async (req, res) => {
  const patients = await prisma.patient.findMany({ include: { handoffs: true } });
  res.json(patients);
});

router.get("/:id", async (req, res) => {
  const patient = await prisma.patient.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { handoffs: { orderBy: { createdAt: "desc" } } },
  });
  res.json(patient);
});

module.exports = router;