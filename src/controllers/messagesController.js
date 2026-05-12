const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.create = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message)
      return res.status(400).json({ error: "Harap isi semua field yang wajib" });

    const msg = await prisma.contactMessage.create({
      data: { name, email, phone: phone || null, subject, message },
    });
    res.status(201).json({ message: "Pesan berhasil dikirim! Kami akan segera menghubungi kamu.", data: msg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.markRead = async (req, res) => {
  try {
    const updated = await prisma.contactMessage.update({
      where: { id: parseInt(req.params.id) },
      data: { isRead: true },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await prisma.contactMessage.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Pesan dihapus" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
