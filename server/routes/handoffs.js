const express = require("express");
const { PrismaClient } = require("@prisma/client");
const OpenAI = require("openai");
const router = express.Router();
const prisma = new PrismaClient();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post("/", async (req, res) => {
  try {
    const { patientId, nurseOut, shift, rawTranscript } = req.body;
    const patient = await prisma.patient.findUnique({ where: { id: patientId } });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a medical documentation assistant. Given a nurse's verbal handoff transcript about a patient, create a structured handoff summary. The patient is ${patient.name}, ${patient.age}yo, Room ${patient.room}${patient.bed}, diagnosed with ${patient.diagnosis}. Allergies: ${patient.allergies}. Code status: ${patient.codeStatus}.

Format the summary in these exact sections using markdown:
## Vitals & Status
## Medications & Treatments  
## Key Events This Shift
## Action Items for Next Shift
## Alerts & Concerns

Be concise but don't miss anything critical. If info wasn't mentioned for a section, write "Not reported this shift."`,
        },
        { role: "user", content: rawTranscript },
      ],
    });

    const summary = completion.choices[0].message.content;
    const handoff = await prisma.handoff.create({
      data: { patientId, nurseOut, shift, rawTranscript, summary, status: "ready" },
    });
    res.json(handoff);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// this MUST come before /:id
router.get("/", async (req, res) => {
  const handoffs = await prisma.handoff.findMany({
    where: { status: "ready" },
    orderBy: { createdAt: "desc" },
    include: { patient: true },
  });
  res.json(handoffs);
});

router.get("/patient/:patientId", async (req, res) => {
  const handoffs = await prisma.handoff.findMany({
    where: { patientId: parseInt(req.params.patientId) },
    orderBy: { createdAt: "desc" },
    include: { patient: true },
  });
  res.json(handoffs);
});

router.get("/:id", async (req, res) => {
  const handoff = await prisma.handoff.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { patient: true, qaPairs: true },
  });
  res.json(handoff);
});

router.post("/:id/ask", async (req, res) => {
  try {
    const { question } = req.body;
    const handoff = await prisma.handoff.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { patient: true, qaPairs: true },
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are helping an incoming nurse understand a patient handoff. You have the original transcript from the outgoing nurse and the structured summary. Answer questions based ONLY on what was said in the transcript. If the information wasn't mentioned, say "This wasn't covered in the handoff - you may want to check the chart or contact the previous nurse."

Patient: ${handoff.patient.name}, Room ${handoff.patient.room}${handoff.patient.bed}
Original transcript: ${handoff.rawTranscript}
Summary: ${handoff.summary}`,
        },
        { role: "user", content: question },
      ],
    });

    const answer = completion.choices[0].message.content;
    const qa = await prisma.qA.create({
      data: { handoffId: handoff.id, question, answer },
    });
    res.json(qa);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/ack", async (req, res) => {
  const { nurseIn } = req.body;
  const handoff = await prisma.handoff.update({
    where: { id: parseInt(req.params.id) },
    data: { nurseIn, status: "acknowledged" },
  });
  res.json(handoff);
});

module.exports = router;