const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const app = express();

app.use(cors());
app.use(express.json());

// ✅ REGISTRO
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.create({
      data: {
        email: email.trim(),
        password: password.trim()
      }
    });

    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Usuario ya existe"
    });
  }
});

// ✅ LOGIN CON ROLE
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email: email.trim() }
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Usuario no encontrado"
    });
  }

  if (user.password !== password.trim()) {
    return res.status(401).json({
      success: false,
      message: "Contraseña incorrecta"
    });
  }

  res.json({
    success: true,
    user
  });
});

// ✅ CREAR AUDITORÍA
app.post("/audit", async (req, res) => {
  const { title } = req.body;

  const audit = await prisma.audit.create({
    data: { title }
  });

  res.json(audit);
});

// ✅ LISTAR AUDITORÍAS
app.get("/audit", async (req, res) => {
  const audits = await prisma.audit.findMany({
    orderBy: {
      createdAt: "desc"
    }
  });

  res.json(audits);
});

// ✅ SERVIDOR
app.listen(3001, () => {
  console.log("Servidor corriendo en puerto 3001");
});
// ✅ CREAR RIESGO
app.post("/risk", async (req, res) => {
  const { title, level, auditId } = req.body;

  const risk = await prisma.risk.create({
    data: {
      title,
      level,
      auditId
    }
  });

  res.json(risk);
});

// ✅ LISTAR RIESGOS POR AUDITORÍA
app.get("/risk/:auditId", async (req, res) => {
  const risks = await prisma.risk.findMany({
    where: {
      auditId: req.params.auditId
    }
  });

  res.json(risks);
});
// ✅ CREAR CONTROL
app.post("/control", async (req, res) => {
  const { title, riskId } = req.body;

  const control = await prisma.control.create({
    data: {
      title,
      riskId
    }
  });

  res.json(control);
});

// ✅ LISTAR CONTROLES DE UN RIESGO
app.get("/control/:riskId", async (req, res) => {
  const controls = await prisma.control.findMany({
    where: {
      riskId: req.params.riskId
    }
  });

  res.json(controls);
});
// ✅ REPORTES GRC
app.get("/report", async (req, res) => {
  const audits = await prisma.audit.count();

  const risks = await prisma.risk.findMany();

  const totalRisks = risks.length;

  const altos = risks.filter(r => r.level === "ALTO").length;
  const medios = risks.filter(r => r.level === "MEDIO").length;
  const bajos = risks.filter(r => r.level === "BAJO").length;

  res.json({
    audits,
    totalRisks,
    altos,
    medios,
    bajos
  });
});
const PDFDocument = require("pdfkit");

// ✅ GENERAR PDF
app.get("/report/pdf", async (req, res) => {
  const doc = new PDFDocument();

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=reporte.pdf");

  doc.pipe(res);

  const audits = await prisma.audit.findMany();
  const risks = await prisma.risk.findMany();

  doc.fontSize(18).text("REPORTE GRC", { align: "center" });

  doc.moveDown();

  doc.fontSize(12).text(`Total auditorías: ${audits.length}`);
  doc.text(`Total riesgos: ${risks.length}`);

  const altos = risks.filter(r => r.level === "ALTO").length;
  const medios = risks.filter(r => r.level === "MEDIO").length;
  const bajos = risks.filter(r => r.level === "BAJO").length;

  doc.moveDown();

  doc.text(`Riesgos Altos: ${altos}`);
  doc.text(`Riesgos Medios: ${medios}`);
  doc.text(`Riesgos Bajos: ${bajos}`);

  doc.moveDown();

  doc.text("Listado de auditorías:");
  audits.forEach(a => {
    doc.text(`- ${a.title}`);
  });

  doc.end();
});