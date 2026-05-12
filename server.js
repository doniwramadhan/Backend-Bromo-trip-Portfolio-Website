require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const PORT = process.env.PORT || 5000;
const prisma = new PrismaClient();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",         require("./src/routes/auth"));
app.use("/api/packages",     require("./src/routes/packages"));
app.use("/api/gallery",      require("./src/routes/gallery"));
app.use("/api/testimonials", require("./src/routes/testimonials"));
app.use("/api/schedules",    require("./src/routes/schedules"));
app.use("/api/messages",     require("./src/routes/messages"));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Bromo Trip API running 🌋" });
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

async function startServer() {
  try {
    await prisma.$connect();
    console.log("✅ Database connected");
    app.listen(PORT, () => {
      console.log(`\n🌋 Bromo Trip API running on http://localhost:${PORT}`);
      console.log(`📁 Uploads served at http://localhost:${PORT}/uploads\n`);
    });
  } catch (err) {
    console.error("❌ Gagal koneksi database:", err.message);
    console.error("Pastikan DATABASE_URL benar dan database Neon aktif.");
    process.exit(1);
  }
}

startServer();
