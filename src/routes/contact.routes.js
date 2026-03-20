const express = require("express");
const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middleware/auth");

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const created = await prisma.contactMessage.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim(),
        message: String(message).trim(),
        isRead: false,
      },
    });

    res.status(201).json({
      message: "Mensaje enviado correctamente",
      data: {
        ...created,
        id: created.id.toString(),
      },
    });
  })
);

router.get(
  "/admin",
  auth,
  asyncHandler(async (req, res) => {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(
      messages.map((m) => ({
        ...m,
        id: m.id.toString(),
      }))
    );
  })
);

router.patch(
  "/admin/:id/read",
  auth,
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({
      message: "Mensaje marcado como leído",
      data: {
        ...updated,
        id: updated.id.toString(),
      },
    });
  })
);

module.exports = router;