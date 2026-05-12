/**
 * Seed Script — Bromo Tengger Semeru Open Trip
 *
 * Yang dilakukan seed ini:
 * 1. Download foto stok Bromo/Semeru dari Unsplash (via public access URLs)
 * 2. Simpan foto ke /uploads/gallery/ dan /uploads/packages/ (lokal, bukan URL di form)
 * 3. Insert admin, packages, itinerary, gallery, testimonials ke database
 *
 * Jalankan: node prisma/seed.js
 */

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const https = require("https");
const http = require("http");
const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

// ─── Folder Paths ────────────────────────────────────────────────────────────
const UPLOADS_DIR = path.join(__dirname, "../uploads");
const GALLERY_DIR = path.join(UPLOADS_DIR, "gallery");
const PACKAGES_DIR = path.join(UPLOADS_DIR, "packages");

const cloudinaryEnabled =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

[UPLOADS_DIR, GALLERY_DIR, PACKAGES_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function uploadToCloudinary(localPath, folder) {
  const fileName = path.basename(localPath, path.extname(localPath));
  const result = await cloudinary.uploader.upload(localPath, {
    folder,
    public_id: fileName,
    overwrite: true,
    resource_type: "image",
  });
  return result.secure_url;
}


// ─── Download Helper ─────────────────────────────────────────────────────────
/**
 * Download file dari URL dan simpan ke dest
 * Unsplash public image URLs tidak perlu API key
 */
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) {
      console.log(`  ✓ Already exists: ${path.basename(dest)}`);
      return resolve(dest);
    }

    const file = fs.createWriteStream(dest);
    const protocol = url.startsWith("https") ? https : http;

    const request = protocol.get(url, (response) => {
      // Handle redirect
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        fs.unlinkSync(dest);
        return downloadFile(response.headers.location, dest)
          .then(resolve)
          .catch(reject);
      }

      if (response.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        return reject(new Error(`Failed: ${response.statusCode} - ${url}`));
      }

      response.pipe(file);
      file.on("finish", () => {
        file.close();
        console.log(`  ✓ Downloaded: ${path.basename(dest)}`);
        resolve(dest);
      });
    });

    request.on("error", (err) => {
      file.close();
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      reject(err);
    });
  });
}

// ─── Unsplash Image Sources ───────────────────────────────────────────────────
// Format: https://images.unsplash.com/photo-{id}?w=1200&q=80
// Foto bebas digunakan (Unsplash License)
const GALLERY_IMAGES = [
  {
    id: "bromo-01",
    url: "https://images.unsplash.com/photo-1570698473700-f4b3e56e4f87?w=1200&q=80",
    caption: "Sunrise di Kawah Bromo",
    location: "Gunung Bromo",
    category: "bromo",
  },
  {
    id: "bromo-02",
    url: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80",
    caption: "Lautan Pasir Tengger",
    location: "Pasir Berbisik, Tengger",
    category: "tengger",
  },
  {
    id: "bromo-03",
    url: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?w=1200&q=80",
    caption: "Penanjakan 1 — Spot Terbaik Sunrise",
    location: "Penanjakan, Bromo",
    category: "bromo",
  },
  {
    id: "semeru-01",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
    caption: "Puncak Mahameru 3.676 mdpl",
    location: "Gunung Semeru",
    category: "semeru",
  },
  {
    id: "semeru-02",
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
    caption: "Ranu Kumbolo — Danau di Atas Awan",
    location: "Ranu Kumbolo, Semeru",
    category: "semeru",
  },
  {
    id: "semeru-03",
    url: "https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?w=1200&q=80",
    caption: "Tanjakan Cinta Ranu Kumbolo",
    location: "Semeru",
    category: "semeru",
  },
  {
    id: "tengger-01",
    url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80",
    caption: "Milky Way di Tengger",
    location: "Tengger, Bromo",
    category: "tengger",
  },
  {
    id: "bromo-04",
    url: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=80",
    caption: "Kawah Bromo dari Atas",
    location: "Gunung Bromo",
    category: "bromo",
  },
  {
    id: "general-01",
    url: "https://images.unsplash.com/photo-1533240332313-0db49b459ad6?w=1200&q=80",
    caption: "Tim Pendaki Bromo",
    location: "Tengger",
    category: "general",
  },
  {
    id: "general-02",
    url: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1200&q=80",
    caption: "Perjalanan Menuju Kawah",
    location: "Bromo",
    category: "general",
  },
  {
    id: "semeru-04",
    url: "https://images.unsplash.com/photo-1476611317561-60117649dd94?w=1200&q=80",
    caption: "Camp di Kalimati",
    location: "Kalimati, Semeru",
    category: "semeru",
  },
  {
    id: "bromo-05",
    url: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1200&q=80",
    caption: "Pagi Hari di Bromo",
    location: "Gunung Bromo",
    category: "bromo",
  },
];

const PACKAGE_IMAGES = [
  {
    id: "pkg-bromo",
    url: "https://images.unsplash.com/photo-1570698473700-f4b3e56e4f87?w=1200&q=80",
  },
  {
    id: "pkg-semeru",
    url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
  },
  {
    id: "pkg-bromo-semeru",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
  },
];

// ─── Seed Data ────────────────────────────────────────────────────────────────
const PACKAGES_DATA = [
  {
    title: "Open Trip Bromo Sunrise 2D1N",
    slug: "open-trip-bromo-sunrise-2d1n",
    description:
      "Rasakan pengalaman menyaksikan matahari terbit di atas lautan awan Bromo yang memukau. Paket 2 hari 1 malam ini dirancang khusus untuk kamu yang ingin menikmati keajaiban Bromo tanpa harus mengambil cuti panjang. Spot terbaik di Penanjakan 1 sudah menunggu kamu.",
    highlight: "Sunrise spektakuler di Penanjakan 1",
    price: 450000,
    duration: "2D1N",
    maxPax: 15,
    difficulty: "Easy",
    coverImage: "pkg-bromo.jpg",
    isFeatured: true,
    itinerary: [
      {
        day: 1,
        title: "Malang → Bromo",
        detail:
          "Kumpul di meeting point Malang pukul 22.00 WIB. Perjalanan menuju Bromo dengan jeep. Tiba di basecamp sekitar 01.00 WIB. Istirahat singkat sebelum bersiap sunrise.",
      },
      {
        day: 2,
        title: "Sunrise → Kawah Bromo → Pulang",
        detail:
          "Pukul 03.00 berangkat ke Penanjakan 1 untuk menyaksikan sunrise. Dilanjutkan ke Kawah Bromo, Pasir Berbisik, dan Bukit Teletubbies. Selesai sekitar 10.00, perjalanan kembali ke Malang.",
      },
    ],
    includes: [
      "Transportasi jeep PP dari Malang",
      "Guide lokal berpengalaman",
      "Tiket masuk kawasan TNBTS",
      "Sarapan pagi di basecamp",
      "Dokumentasi foto perjalanan",
    ],
    excludes: [
      "Makan malam",
      "Akomodasi (bisa request tambahan)",
      "Keperluan pribadi",
      "Porter (jika dibutuhkan)",
    ],
  },
  {
    title: "Open Trip Semeru 4D3N",
    slug: "open-trip-semeru-4d3n",
    description:
      "Daki gunung tertinggi di Pulau Jawa — Mahameru 3.676 mdpl. Paket 4 hari 3 malam ini melewati jalur Ranu Pane, Ranu Kumbolo yang legendaris, Tanjakan Cinta, Kalimati, hingga summit Mahameru. Batas vegetasi tertinggi Jawa ada di sini.",
    highlight: "Summit Mahameru, atap Pulau Jawa",
    price: 1850000,
    duration: "4D3N",
    maxPax: 12,
    difficulty: "Hard",
    coverImage: "pkg-semeru.jpg",
    isFeatured: true,
    itinerary: [
      {
        day: 1,
        title: "Malang → Ranu Pane → Ranu Kumbolo",
        detail:
          "Berangkat dari Malang pagi hari, registrasi di Ranu Pane. Trek menuju Ranu Kumbolo (4.500m dari Ranu Pane). Camp di tepi danau Ranu Kumbolo.",
      },
      {
        day: 2,
        title: "Ranu Kumbolo → Kalimati",
        detail:
          "Melintasi Tanjakan Cinta dan Oro-oro Ombo yang luas. Menikmati Padang Savana Jambangan. Tiba di Kalimati — camp terakhir sebelum summit.",
      },
      {
        day: 3,
        title: "Summit Mahameru → Kalimati → Ranu Kumbolo",
        detail:
          "Midnight push (00.00 WIB) menuju puncak Mahameru. Summit sekitar pukul 05.00. Menyaksikan matahari terbit dari atap Jawa. Turun ke Kalimati, lanjut ke Ranu Kumbolo.",
      },
      {
        day: 4,
        title: "Ranu Kumbolo → Ranu Pane → Malang",
        detail:
          "Sarapan pagi di Ranu Kumbolo. Trek turun menuju Ranu Pane. Perjalanan kembali ke Malang. Tiba sekitar sore hari.",
      },
    ],
    includes: [
      "Transport Malang-Ranu Pane PP",
      "Guide & Porter profesional",
      "Surat izin pendakian (SIMAKSI)",
      "Tenda & matras",
      "Makan 3x sehari selama pendakian",
      "P3K dan emergency equipment",
      "Dokumentasi perjalanan",
    ],
    excludes: [
      "Sleeping bag (bisa sewa)",
      "Carrier/daypack",
      "Keperluan pribadi",
      "Biaya medis darurat",
    ],
  },
  {
    title: "Open Trip Bromo + Semeru 6D5N",
    slug: "open-trip-bromo-semeru-6d5n",
    description:
      "Paket komplit kawasan Tengger Semeru. Hari pertama dan kedua menjelajahi Bromo, lautan pasir, dan sunrise di Penanjakan. Hari berikutnya mendaki Semeru hingga summit Mahameru. Pengalaman paling epik di Jawa Timur dalam satu perjalanan.",
    highlight: "Bromo + Semeru dalam satu trip",
    price: 2350000,
    duration: "6D5N",
    maxPax: 10,
    difficulty: "Hard",
    coverImage: "pkg-bromo-semeru.jpg",
    isFeatured: true,
    itinerary: [
      {
        day: 1,
        title: "Malang → Bromo",
        detail:
          "Berangkat malam dari Malang. Tiba di basecamp Bromo dini hari. Istirahat sebelum sunrise.",
      },
      {
        day: 2,
        title: "Sunrise Bromo → Jeep Tour",
        detail:
          "Sunrise di Penanjakan 1. Jeep tour ke Kawah Bromo, Pasir Berbisik, Bukit Teletubbies. Sore kembali ke penginapan Probolinggo.",
      },
      {
        day: 3,
        title: "Probolinggo → Ranu Pane → Ranu Kumbolo",
        detail:
          "Perjalanan ke Ranu Pane. Registrasi dan mulai trek ke Ranu Kumbolo. Camp di tepi danau.",
      },
      {
        day: 4,
        title: "Ranu Kumbolo → Kalimati",
        detail:
          "Melewati Oro-oro Ombo dan Savana Jambangan. Tiba di Kalimati untuk persiapan summit.",
      },
      {
        day: 5,
        title: "Summit Mahameru → Ranu Kumbolo",
        detail:
          "Midnight push pukul 00.00. Summit Mahameru saat fajar. Turun kembali ke Ranu Kumbolo.",
      },
      {
        day: 6,
        title: "Ranu Pane → Malang",
        detail:
          "Trek turun ke Ranu Pane. Perjalanan pulang ke Malang. Tiba sore hari.",
      },
    ],
    includes: [
      "Semua transport selama trip",
      "Guide & Porter berpengalaman",
      "SIMAKSI Semeru",
      "Tiket masuk Bromo (TNBTS)",
      "Penginapan 1 malam di Probolinggo",
      "Tenda, matras, & perlengkapan camp",
      "Makan 3x sehari saat pendakian Semeru",
      "Sarapan saat di Bromo",
      "Dokumentasi foto & video",
      "P3K lengkap",
    ],
    excludes: [
      "Sleeping bag (bisa sewa Rp50.000/hari)",
      "Carrier (bisa sewa Rp50.000/hari)",
      "Makan malam di Probolinggo",
      "Keperluan pribadi",
    ],
  },
];

const TESTIMONIALS_DATA = [
  {
    name: "Rizky Pratama",
    rating: 5,
    comment:
      "Trip Bromo pertama saya dan langsung jatuh cinta! Guide-nya ramah dan profesional banget. Sunrise di Penanjakan 1 adalah momen yang nggak akan pernah saya lupakan. Dijamin balik lagi!",
    tripDate: "Maret 2024",
    isPublished: true,
  },
  {
    name: "Siti Nurbaya",
    rating: 5,
    comment:
      "Semeru 4D3N adalah pencapaian terbesar dalam hidup saya. Tim guide sabar dan supportif banget. Kalau nggak karena mereka, mungkin saya nggak akan sampai puncak Mahameru. Worth every rupiah!",
    tripDate: "Juli 2024",
    isPublished: true,
  },
  {
    name: "Budi Santoso",
    rating: 4,
    comment:
      "Paket Bromo + Semeru komplit dan well-organized. Logistiknya rapi, makanan enak, dan guide tahu jalur dengan sangat baik. Sedikit catatan: jeep di Bromo sedikit ramai, tapi itu di luar kendali operator.",
    tripDate: "Agustus 2024",
    isPublished: true,
  },
  {
    name: "Dewi Rahmawati",
    rating: 5,
    comment:
      "Sebagai solo traveler perempuan, saya sangat merasa aman dan nyaman. Group-nya seru, guide-nya perhatian, dan momen sunrise Bromo itu... nggak ada duanya. Highly recommended!",
    tripDate: "Oktober 2024",
    isPublished: true,
  },
  {
    name: "Andi Wijaya",
    rating: 5,
    comment:
      "Ini trip ke-3 saya sama tim ini dan selalu puas. Konsisten dari segi kualitas guide, kebersihan camp, dan keamanan. Sudah rekomendasikan ke lebih dari 10 teman saya!",
    tripDate: "November 2024",
    isPublished: true,
  },
];

// ─── Main Seed ────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n🌋 Starting Bromo Tengger Semeru seed...\n");

  // 1. Download gallery images
  console.log("📸 Downloading gallery images from Unsplash...");
  const galleryDownloads = GALLERY_IMAGES.map((img) =>
    downloadFile(img.url, path.join(GALLERY_DIR, `${img.id}.jpg`)).catch(
      (err) => console.warn(`  ⚠ Gagal download ${img.id}: ${err.message}`)
    )
  );
  await Promise.all(galleryDownloads);

  // 2. Download package cover images
  console.log("\n🖼  Downloading package cover images...");
  const pkgDownloads = PACKAGE_IMAGES.map((img) =>
    downloadFile(img.url, path.join(PACKAGES_DIR, `${img.id}.jpg`)).catch(
      (err) => console.warn(`  ⚠ Gagal download ${img.id}: ${err.message}`)
    )
  );
  await Promise.all(pkgDownloads);

  // 3. Hapus data lama
  console.log("\n🗑  Clearing old data...");
  await prisma.contactMessage.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.gallery.deleteMany();
  await prisma.itinerary.deleteMany();
  await prisma.include.deleteMany();
  await prisma.exclude.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.package.deleteMany();
  await prisma.admin.deleteMany();

  const galleryUrlMap = {};
  const packageUrlMap = {};

  if (cloudinaryEnabled) {
    console.log("\n☁️ Uploading seed images to Cloudinary...");

    for (const img of GALLERY_IMAGES) {
      const filename = `${img.id}.jpg`;
      const localPath = path.join(GALLERY_DIR, filename);
      if (!fs.existsSync(localPath)) {
        console.warn(`  ⚠ Gallery file missing: ${filename}`);
        continue;
      }
      try {
        const url = await uploadToCloudinary(localPath, "bromo-trip/gallery");
        galleryUrlMap[img.id] = url;
        console.log(`  ✓ Gallery uploaded: ${filename}`);
      } catch (err) {
        console.warn(`  ⚠ Failed upload gallery ${filename}: ${err.message}`);
      }
    }

    for (const img of PACKAGE_IMAGES) {
      const filename = `${img.id}.jpg`;
      const localPath = path.join(PACKAGES_DIR, filename);
      if (!fs.existsSync(localPath)) {
        console.warn(`  ⚠ Package file missing: ${filename}`);
        continue;
      }
      try {
        const url = await uploadToCloudinary(localPath, "bromo-trip/packages");
        packageUrlMap[img.id] = url;
        console.log(`  ✓ Package uploaded: ${filename}`);
      } catch (err) {
        console.warn(`  ⚠ Failed upload package ${filename}: ${err.message}`);
      }
    }
  }

  // 4. Create admin
  console.log("👤 Creating admin user...");
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.create({
    data: {
      name: "Admin Bromo Trip",
      email: "admin@bromotrip.com",
      password: hashedPassword,
    },
  });

  // Inject Cloudinary URLs into package seed data if available
  for (const pkg of PACKAGES_DATA) {
    if (packageUrlMap[pkg.coverImage]) {
      pkg.coverImage = packageUrlMap[pkg.coverImage];
    }
  }

  // 5. Create packages
  console.log("📦 Seeding packages...");
  for (const pkg of PACKAGES_DATA) {
    const { itinerary, includes, excludes, ...pkgData } = pkg;

    const createdPkg = await prisma.package.create({
      data: {
        ...pkgData,
        itinerary: { create: itinerary },
        includes: { create: includes.map((item) => ({ item })) },
        excludes: { create: excludes.map((item) => ({ item })) },
      },
    });

    // Generate schedules (3 bulan ke depan)
    const now = new Date();
    for (let m = 0; m < 3; m++) {
      const start = new Date(now);
      start.setMonth(start.getMonth() + m);
      start.setDate(15);

      const end = new Date(start);
      const daysNum = parseInt(pkgData.duration.replace("D", "").split("N")[0]);
      end.setDate(end.getDate() + daysNum - 1);

      await prisma.schedule.create({
        data: {
          packageId: createdPkg.id,
          startDate: start,
          endDate: end,
          availSlots: pkgData.maxPax,
          bookedSlots: Math.floor(Math.random() * 5),
          isOpen: true,
        },
      });
    }

    console.log(`  ✓ Package: ${pkgData.title}`);
  }

  // 6. Seed gallery
  console.log("\n🖼  Seeding gallery records...");
  for (const img of GALLERY_IMAGES) {
    const filename = `${img.id}.jpg`;
    const fileExists = fs.existsSync(path.join(GALLERY_DIR, filename));
    const storedValue = galleryUrlMap[img.id] || (fileExists ? filename : `placeholder-${img.category}.jpg`);

    await prisma.gallery.create({
      data: {
        filename: storedValue,
        caption: img.caption,
        location: img.location,
        category: img.category,
        isActive: true,
      },
    });
  }

  // 7. Seed testimonials
  console.log("💬 Seeding testimonials...");
  for (const t of TESTIMONIALS_DATA) {
    await prisma.testimonial.create({ data: t });
  }

  console.log("\n✅ Seed selesai!\n");
  console.log("─────────────────────────────────────");
  console.log("  Admin Email : admin@bromotrip.com");
  console.log("  Admin Pass  : admin123");
  console.log("─────────────────────────────────────\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
