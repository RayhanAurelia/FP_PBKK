// ============================================================================
// MAIN.TS - Application Entry Point
// ============================================================================
// File ini adalah entry point aplikasi NestJS
// Fungsi: Bootstrap aplikasi dan setup global configurations
// ============================================================================

import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { join } from "path";

/**
 * bootstrap - Initialize dan start aplikasi
 *
 * Setup yang dilakukan:
 * 1. Create NestJS application instance
 * 2. Enable CORS untuk frontend access
 * 3. Setup global validation pipe
 * 4. Setup static assets untuk uploaded files
 * 5. Start server
 */
async function bootstrap() {
  // Create NestJS application dengan Express adapter
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // ============================================================================
  // CORS Configuration
  // ============================================================================
  // Enable CORS agar frontend bisa akses backend API
  // origin: URL frontend yang diizinkan
  // credentials: Allow cookies/auth headers
  app.enableCors({
    origin: process.env.FRONTEND_URL || "http://localhost:3001",
    credentials: true,
  });

  // ============================================================================
  // Global Validation Pipe
  // ============================================================================
  // Automatically validate semua incoming requests menggunakan class-validator
  // whitelist: Remove properties yang tidak ada di DTO
  // forbidNonWhitelisted: Throw error jika ada extra properties
  // transform: Auto-transform payloads ke DTO instances
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties yang tidak di-declare di DTO
      forbidNonWhitelisted: true, // Throw error jika ada unknown properties
      transform: true, // Auto-transform JSON to DTO class instances
      transformOptions: {
        enableImplicitConversion: true, // Auto-convert types (string to number, etc)
      },
    })
  );

  // ============================================================================
  // Static Assets
  // ============================================================================
  // Serve uploaded files sebagai static assets
  // Contoh: http://localhost:3000/uploads/recipes/image.jpg
  // Use process.cwd() so static serving resolves correctly in dev and runtime
  const uploadsPath = join(process.cwd(), "uploads");
  console.log(`Serving uploaded files from: ${uploadsPath}`);
  app.useStaticAssets(uploadsPath, {
    prefix: "/uploads/", // URL prefix (include trailing slash)
  });

  // ============================================================================
  // Start Server
  // ============================================================================
  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log("");
  console.log("🚀 RecipeHub Backend Server");
  console.log("================================");
  console.log(`📡 Server running on: http://localhost:${port}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🗄️  Database: SQLite (${process.env.DATABASE_URL})`);
  console.log("================================");
  console.log("");
}

// Start the application
bootstrap();
