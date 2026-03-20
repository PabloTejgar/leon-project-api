const express = require("express");
const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middleware/auth");

const router = express.Router();

router.get(
  "/posts",
  asyncHandler(async (req, res) => {
    const posts = await prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(
      posts.map((post) => ({
        ...post,
        id: post.id.toString(),
      }))
    );
  })
);

router.get(
  "/posts/:id",
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    const post = await prisma.blogPost.findUnique({
      where: { id },
    });

    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    res.json({
      ...post,
      id: post.id.toString(),
    });
  })
);

router.post(
  "/posts",
  auth,
  asyncHandler(async (req, res) => {
    const { title, excerpt, tag, imageUrl, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title y content son obligatorios" });
    }

    const created = await prisma.blogPost.create({
      data: {
        title: String(title).trim(),
        excerpt: excerpt ? String(excerpt).trim() : null,
        tag: tag ? String(tag).trim() : null,
        imageUrl: imageUrl ? String(imageUrl).trim() : null,
        content: String(content).trim(),
        category: category ? String(category).trim() : null,
      },
    });

    res.status(201).json({
      message: "Post creado",
      data: {
        ...created,
        id: created.id.toString(),
      },
    });
  })
);

router.put(
  "/posts/:id",
  auth,
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);
    const { title, excerpt, tag, imageUrl, content, category } = req.body;

    const updated = await prisma.blogPost.update({
      where: { id },
      data: {
        title: title ? String(title).trim() : undefined,
        excerpt: excerpt !== undefined ? String(excerpt).trim() : undefined,
        tag: tag !== undefined ? String(tag).trim() : undefined,
        imageUrl: imageUrl !== undefined ? String(imageUrl).trim() : undefined,
        content: content !== undefined ? String(content).trim() : undefined,
        category: category !== undefined ? String(category).trim() : undefined,
      },
    });

    res.json({
      message: "Post actualizado",
      data: {
        ...updated,
        id: updated.id.toString(),
      },
    });
  })
);

router.delete(
  "/posts/:id",
  auth,
  asyncHandler(async (req, res) => {
    const id = BigInt(req.params.id);

    await prisma.blogPost.delete({
      where: { id },
    });

    res.json({ message: "Post eliminado" });
  })
);

router.get(
  "/posts/:id/comments",
  asyncHandler(async (req, res) => {
    const postId = BigInt(req.params.id);

    const comments = await prisma.blogComment.findMany({
      where: { postId },
      orderBy: { createdAt: "asc" },
    });

    res.json(
      comments.map((comment) => ({
        ...comment,
        id: comment.id.toString(),
        postId: comment.postId.toString(),
      }))
    );
  })
);

router.post(
  "/posts/:id/comments",
  asyncHandler(async (req, res) => {
    const postId = BigInt(req.params.id);
    const { authorName, content } = req.body;

    if (!authorName || !content) {
      return res.status(400).json({ error: "authorName y content son obligatorios" });
    }

    const post = await prisma.blogPost.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    const created = await prisma.blogComment.create({
      data: {
        postId,
        authorName: String(authorName).trim(),
        content: String(content).trim(),
      },
    });

    res.status(201).json({
      message: "Comentario creado",
      data: {
        ...created,
        id: created.id.toString(),
        postId: created.postId.toString(),
      },
    });
  })
);

module.exports = router;