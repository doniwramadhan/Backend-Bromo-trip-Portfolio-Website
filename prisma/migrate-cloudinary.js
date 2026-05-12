require("dotenv").config();
const path = require("path");
const fs = require("fs");
const { PrismaClient } = require("@prisma/client");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const GALLERY_DIR = path.join(UPLOADS_DIR, "gallery");
const PACKAGES_DIR = path.join(UPLOADS_DIR, "packages");

const isAbsoluteUrl = (value) => typeof value === "string" && /^(https?:)?\/\//i.test(value);

function getPublicIdFromUrl(url) {
  if (!url) return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match ? match[1] : null;
}

async function uploadFileToCloudinary(localPath, folder) {
  if (!fs.existsSync(localPath)) {
    throw new Error(`Local file not found: ${localPath}`);
  }

  const fileName = path.basename(localPath, path.extname(localPath));
  const publicId = `${folder}/${fileName}`;

  const result = await cloudinary.uploader.upload(localPath, {
    folder,
    public_id: fileName,
    overwrite: true,
    resource_type: "image",
  });

  return result.secure_url;
}

async function migrateGallery() {
  const gallery = await prisma.gallery.findMany();
  console.log(`Found ${gallery.length} gallery records`);

  for (const item of gallery) {
    if (isAbsoluteUrl(item.filename)) {
      console.log(`  [skip] already Cloudinary: ${item.filename}`);
      continue;
    }

    const localPath = path.join(GALLERY_DIR, item.filename || "");
    if (!fs.existsSync(localPath)) {
      console.warn(`  [missing] local gallery file not found: ${item.filename}`);
      continue;
    }

    try {
      const uploadedUrl = await uploadFileToCloudinary(localPath, "bromo-trip/gallery");
      await prisma.gallery.update({
        where: { id: item.id },
        data: { filename: uploadedUrl },
      });
      console.log(`  [updated] gallery/${item.filename} -> ${uploadedUrl}`);
    } catch (err) {
      console.error(`  [error] gallery/${item.filename}: ${err.message}`);
    }
  }
}

async function migratePackages() {
  const packages = await prisma.package.findMany();
  console.log(`Found ${packages.length} package records`);

  for (const pkg of packages) {
    if (!pkg.coverImage) {
      console.log(`  [skip] package ${pkg.id} has no coverImage`);
      continue;
    }

    if (isAbsoluteUrl(pkg.coverImage)) {
      console.log(`  [skip] already Cloudinary: ${pkg.coverImage}`);
      continue;
    }

    const localPath = path.join(PACKAGES_DIR, pkg.coverImage);
    if (!fs.existsSync(localPath)) {
      console.warn(`  [missing] local package file not found: ${pkg.coverImage}`);
      continue;
    }

    try {
      const uploadedUrl = await uploadFileToCloudinary(localPath, "bromo-trip/packages");
      await prisma.package.update({
        where: { id: pkg.id },
        data: { coverImage: uploadedUrl },
      });
      console.log(`  [updated] packages/${pkg.coverImage} -> ${uploadedUrl}`);
    } catch (err) {
      console.error(`  [error] packages/${pkg.coverImage}: ${err.message}`);
    }
  }
}

async function main() {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error("Missing Cloudinary environment variables. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.");
    process.exit(1);
  }

  try {
    console.log("Starting Cloudinary migration...");
    await migrateGallery();
    await migratePackages();
    console.log("Migration complete.");
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
