const { PrismaClient } = require("@prisma/client");
const { cloudinary } = require("../middleware/cloudinaryUpload");

const prisma = new PrismaClient();

function extractCloudinaryPublicId(url) {
  const match = url?.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match ? match[1] : null;
}

exports.getAll = async (req, res) => {
  try {
    const { category } = req.query;
    const where = { isActive: true };
    if (category && category !== "all") where.category = category;

    const gallery = await prisma.gallery.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    res.json(gallery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.adminGetAll = async (req, res) => {
  try {
    const gallery = await prisma.gallery.findMany({ orderBy: { createdAt: "desc" } });
    res.json(gallery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.upload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "File foto wajib diupload" });

    const { caption, location, category } = req.body;
    const photo = await prisma.gallery.create({
      data: {
        filename: req.file.path, // Cloudinary URL
        caption: caption || null,
        location: location || null,
        category: category || "general",
        isActive: true,
      },
    });
    res.status(201).json(photo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const photo = await prisma.gallery.findUnique({ where: { id } });
    const updated = await prisma.gallery.update({
      where: { id },
      data: { isActive: !photo.isActive },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const photo = await prisma.gallery.findUnique({ where: { id } });
    
    // Delete from Cloudinary using the public ID
    if (photo?.filename) {
      try {
        const publicId = extractCloudinaryPublicId(photo.filename);
        if (publicId) await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.warn("Warning: Could not delete file from Cloudinary", cloudErr.message);
      }
    }
    
    await prisma.gallery.delete({ where: { id } });
    res.json({ message: "Foto berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
