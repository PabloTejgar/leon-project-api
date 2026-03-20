const express = require("express");
const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middleware/auth");

const router = express.Router();

router.get(
  "/threads",
  asyncHandler(async (req, res) => {
    const isAdmin = !!req.headers.authorization;

    const threads = await prisma.forumThread.findMany({
      where: isAdmin ? {} : { approved: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(
      threads.map((thread) => ({
        ...thread,
        id: thread.id.toString(),
      }))
    );
  })
);

router.get(
  "/threads/:id",
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    const thread = await prisma.forumThread.findUnique({
      where: { id },
    });

    if (!thread) {
      return res.status(404).json({ error: "Hilo no encontrado" });
    }

    const messages = await prisma.forumMessage.findMany({
      where: {
        threadId: id,
        approved: true,
      },
      orderBy: { createdAt: "asc" },
    });

    res.json({
      ...thread,
      id: thread.id.toString(),
      messages: messages.map((m) => ({
        ...m,
        id: m.id.toString(),
        threadId: m.threadId.toString(),
      })),
    });
  })
);

router.post(
  "/threads",
  asyncHandler(async (req, res) => {
    const { title, content, authorName } = req.body;

    if (!title || !content || !authorName) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const created = await prisma.forumThread.create({
      data: {
        title: String(title).trim(),
        content: String(content).trim(),
        authorName: String(authorName).trim(),
        approved: false,
      },
    });

    res.status(201).json({
      message: "Hilo creado y pendiente de aprobación",
      data: {
        ...created,
        id: created.id.toString(),
      },
    });
  })
);

router.post(
  "/threads/:id/messages",
  asyncHandler(async (req, res) => {
    const threadId = BigInt(req.params.id);
    const { content, authorName } = req.body;

    if (!content || !authorName) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const thread = await prisma.forumThread.findUnique({
      where: { id: threadId },
      select: { id: true },
    });

    if (!thread) {
      return res.status(404).json({ error: "Hilo no encontrado" });
    }

    const created = await prisma.forumMessage.create({
      data: {
        threadId,
        content: String(content).trim(),
        authorName: String(authorName).trim(),
        approved: false,
      },
    });

    res.status(201).json({
      message: "Respuesta creada y pendiente de aprobación",
      data: {
        ...created,
        id: created.id.toString(),
        threadId: created.threadId.toString(),
      },
    });
  })
);

router.patch(
  "/threads/:id/approve",
  auth,
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    const updated = await prisma.forumThread.update({
      where: { id },
      data: { approved: true },
    });

    res.json({
      message: "Hilo aprobado",
      data: {
        ...updated,
        id: updated.id.toString(),
      },
    });
  })
);

router.patch(
  "/messages/:id/approve",
  auth,
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    const updated = await prisma.forumMessage.update({
      where: { id },
      data: { approved: true },
    });

    res.json({
      message: "Mensaje aprobado",
      data: {
        ...updated,
        id: updated.id.toString(),
        threadId: updated.threadId.toString(),
      },
    });
  })
);

module.exports = router;