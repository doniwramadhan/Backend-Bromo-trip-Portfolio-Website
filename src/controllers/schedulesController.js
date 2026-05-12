const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getByPackage = async (req, res) => {
  try {
    const schedules = await prisma.schedule.findMany({
      where: { packageId: parseInt(req.params.packageId), isOpen: true, startDate: { gte: new Date() } },
      orderBy: { startDate: "asc" },
    });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.adminGetAll = async (req, res) => {
  try {
    const schedules = await prisma.schedule.findMany({
      include: { package: { select: { title: true, duration: true } } },
      orderBy: { startDate: "asc" },
    });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { packageId, startDate, endDate, availSlots } = req.body;
    const schedule = await prisma.schedule.create({
      data: {
        packageId: parseInt(packageId),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        availSlots: parseInt(availSlots),
      },
    });
    res.status(201).json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = { ...req.body };
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);
    if (data.availSlots) data.availSlots = parseInt(data.availSlots);
    if (data.bookedSlots) data.bookedSlots = parseInt(data.bookedSlots);
    const schedule = await prisma.schedule.update({ where: { id }, data });
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await prisma.schedule.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: "Jadwal dihapus" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
