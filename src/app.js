const express = require("express");
const cors = require("cors");
const { frontendUrl } = require("./config/env");

const authRoutes = require("./routes/auth.routes");
const contactRoutes = require("./routes/contact.routes");
const blogRoutes = require("./routes/blog.routes");
const forumRoutes = require("./routes/forum.routes");

const app = express();

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "API LeonProyecta funcionando",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/forum", forumRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    error: "Error interno del servidor",
  });
});

module.exports = app;