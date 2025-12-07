// ============================================================================
// MULTER CONFIG - File Upload Configuration
// ============================================================================
// Konfigurasi untuk upload file menggunakan multer
// ============================================================================

import { diskStorage } from "multer";
import { extname, join } from "path";
import { existsSync, mkdirSync } from "fs";
import { BadRequestException } from "@nestjs/common";
import { MulterOptions } from "@nestjs/platform-express/multer/interfaces/multer-options.interface";

/**
 * Upload directory path
 * Files akan disimpan di: backend/uploads/recipes/
 */
export const UPLOAD_DIR = join(process.cwd(), "uploads", "recipes");

/**
 * Ensure upload directory exists
 * Buat folder jika belum ada
 */
if (!existsSync(UPLOAD_DIR)) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  console.log(`✅ Upload directory created: ${UPLOAD_DIR}`);
}

/**
 * ============================================================================
 * FILE FILTER - Validate file type
 * ============================================================================
 * Hanya accept image files (jpg, jpeg, png, gif, webp)
 *
 * @param req - Request object
 * @param file - File being uploaded
 * @param callback - Callback function
 *
 * Allowed MIME types:
 * - image/jpeg
 * - image/png
 * - image/gif
 * - image/webp
 */
export const imageFileFilter = (req: any, file: any, callback: any) => {
  // Check MIME type - support both image/jpeg and image/jpg
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(
      new BadRequestException(
        "Only image files are allowed (jpg, jpeg, png, gif, webp)"
      ),
      false
    );
  }
};

/**
 * ============================================================================
 * FILE NAMING STRATEGY
 * ============================================================================
 * Generate unique filename untuk prevent conflicts
 *
 * Format: {timestamp}-{random}-{original-extension}
 * Example: 1234567890-abc123.jpg
 *
 * @param req - Request object
 * @param file - File being uploaded
 * @param callback - Callback function
 */
export const editFileName = (req: any, file: any, callback: any) => {
  // Get file extension
  const fileExtension = extname(file.originalname);

  // Generate random string
  const randomName = Array(16)
    .fill(null)
    .map(() => Math.round(Math.random() * 16).toString(16))
    .join("");

  // Create unique filename
  const uniqueFilename = `${Date.now()}-${randomName}${fileExtension}`;

  callback(null, uniqueFilename);
};

/**
 * ============================================================================
 * MULTER OPTIONS
 * ============================================================================
 * Complete multer configuration
 *
 * Features:
 * - Disk storage dengan custom naming
 * - File type validation (image only)
 * - File size limit (5MB)
 */
export const multerOptions: MulterOptions = {
  // Storage configuration
  storage: diskStorage({
    destination: UPLOAD_DIR, // Where to save files
    filename: editFileName, // How to name files
  }),

  // File filter (validation)
  fileFilter: imageFileFilter,

  // File size limit: 15MB
  limits: {
    fileSize: 15 * 1024 * 1024, // 15MB in bytes
  },
};

/**
 * ============================================================================
 * HELPER FUNCTIONS
 * ============================================================================
 */

/**
 * Get file URL untuk client
 * Convert file path ke URL yang bisa diakses
 *
 * @param filename - Nama file
 * @returns URL string
 *
 * Example:
 * Input: "1234567890-abc123.jpg"
 * Output: "http://localhost:3000/uploads/recipes/1234567890-abc123.jpg"
 */
export function getFileUrl(filename: string, baseUrl?: string): string {
  const base = baseUrl || "http://localhost:3000";
  return `${base}/uploads/recipes/${filename}`;
}

/**
 * Get file path dari filename
 * Convert filename ke absolute file path
 *
 * @param filename - Nama file
 * @returns Absolute file path
 *
 * Example:
 * Input: "1234567890-abc123.jpg"
 * Output: "/path/to/backend/uploads/recipes/1234567890-abc123.jpg"
 */
export function getFilePath(filename: string): string {
  return join(UPLOAD_DIR, filename);
}
