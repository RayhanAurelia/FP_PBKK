import { Module } from "@nestjs/common";
import { UploadService } from "./upload.service";
import { UploadController } from "./upload.controller";
import { PrismaService } from "../prisma.service";

/**
 * UploadModule - File upload feature module
 *
 * Responsibilities:
 * - Upload recipe images
 * - Delete recipe images
 * - Serve uploaded files
 *
 * Providers:
 * - UploadService: Business logic
 * - PrismaService: Database access
 *
 * Controllers:
 * - UploadController: HTTP endpoints
 *
 * Exports:
 * - UploadService: Export untuk digunakan di module lain
 */
@Module({
  providers: [UploadService, PrismaService],
  controllers: [UploadController],
  exports: [UploadService], // Export untuk RecipeModule
})
export class UploadModule {}
