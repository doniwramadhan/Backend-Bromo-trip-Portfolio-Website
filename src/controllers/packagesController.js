const { PrismaClient } = require("@prisma/client");
const { sendPrismaError } = require("../utils/prismaError");
const { cloudinary } = require("../middleware/cloudinaryUpload");

const prisma = new PrismaClient();

function extractCloudinaryPublicId(url) {
  const match = url?.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match ? match[1] : null;
}

const include = {
  itinerary: { orderBy: { day: "asc" } },
  includes: true,
  excludes: true,
  schedules: { orderBy: { startDate: "asc" } },
};

// Public
exports.getAll = async (req, res) => {
  try {
    const packages = await prisma.package.findMany({
      where: { isActive: true },
      include,
      orderBy: { isFeatured: "desc" },
    });
    res.json(packages);
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

exports.getOne = async (req, res) => {
  try {
    const pkg = await prisma.package.findUnique({
      where: { slug: req.params.slug },
      include,
    });
    if (!pkg) return res.status(404).json({ error: "Paket tidak ditemukan" });
    res.json(pkg);
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

// Admin
exports.adminGetAll = async (req, res) => {
  try {
    const packages = await prisma.package.findMany({ include, orderBy: { createdAt: "desc" } });
    res.json(packages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, slug, description, highlight, price, duration, maxPax, difficulty, isFeatured, itinerary, includes: inc, excludes: exc } = req.body;
    const coverImage = req.file ? req.file.path : null; // Cloudinary URL

    const pkg = await prisma.package.create({
      data: {
        title, slug, description, highlight,
        price: parseInt(price),
        duration, difficulty,
        maxPax: parseInt(maxPax),
        coverImage,
        isFeatured: isFeatured === "true",
        itinerary: { create: JSON.parse(itinerary || "[]") },
        includes: { create: JSON.parse(inc || "[]").map(i => ({ item: i })) },
        excludes: { create: JSON.parse(exc || "[]").map(i => ({ item: i })) },
      },
      include,
    });
    res.status(201).json(pkg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = { ...req.body };
    if (req.file) data.coverImage = req.file.path; // Cloudinary URL
    if (data.price) data.price = parseInt(data.price);
    if (data.maxPax) data.maxPax = parseInt(data.maxPax);
    if (data.isFeatured !== undefined) data.isFeatured = data.isFeatured === "true";

    // Remove relational fields from direct update
    delete data.itinerary; delete data.includes; delete data.excludes;

    const pkg = await prisma.package.update({ where: { id }, data, include });
    res.json(pkg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const pkg = await prisma.package.findUnique({ where: { id } });
    const updated = await prisma.package.update({
      where: { id },
      data: { isActive: !pkg.isActive },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const pkg = await prisma.package.findUnique({ where: { id } });
    
    // Delete from Cloudinary using the public ID
    if (pkg?.coverImage) {
      try {
        const publicId = extractCloudinaryPublicId(pkg.coverImage);
        if (publicId) await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.warn("Warning: Could not delete file from Cloudinary", cloudErr.message);
      }
    }
    
    await prisma.package.delete({ where: { id } });
    res.json({ message: "Paket berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
