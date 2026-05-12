const { PrismaClient } = require("@prisma/client");
const { sendPrismaError } = require("../utils/prismaError");
const prisma = new PrismaClient();

exports.getPublished = async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(testimonials);
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

exports.submit = async (req, res) => {
  try {
    const { name, rating, comment, tripDate } = req.body;
    const t = await prisma.testimonial.create({
      data: { name, rating: parseInt(rating), comment, tripDate, isPublished: false },
    });
    res.status(201).json({ message: "Testimoni berhasil dikirim, menunggu moderasi.", data: t });
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

// Admin
exports.adminGetAll = async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
    res.json(testimonials);
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

exports.togglePublish = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const t = await prisma.testimonial.findUnique({ where: { id } });
    const updated = await prisma.testimonial.update({
      where: { id },
      data: { isPublished: !t.isPublished },
    });
    res.json(updated);
  } catch (err) {
    return sendPrismaError(res, err);
  }
};

exports.delete = async (req, res) => {
  try {
    await prisma.testimonial.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Testimoni berhasil dihapus" });
  } catch (err) {
    return sendPrismaError(res, err);
  }
};
