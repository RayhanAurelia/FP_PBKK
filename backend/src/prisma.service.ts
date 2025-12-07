// ============================================================================
// PRISMA SERVICE
// ============================================================================
// Service ini adalah wrapper untuk Prisma Client yang terintegrasi dengan NestJS
// Tujuan: Menyediakan Prisma Client sebagai injectable service di seluruh aplikasi
// ============================================================================

import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

/**
 * PrismaService - Injectable Prisma Client untuk NestJS
 *
 * Fungsi Utama:
 * 1. Extend PrismaClient untuk menggunakan semua Prisma methods
 * 2. Implement OnModuleInit - connect ke database saat module di-initialize
 * 3. Implement OnModuleDestroy - disconnect saat aplikasi shutdown
 *
 * Kegunaan:
 * - Inject service ini di module/service lain untuk database operations
 * - Contoh: constructor(private prisma: PrismaService) {}
 * - Usage: await this.prisma.user.findMany()
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  /**
   * Constructor - Initialize PrismaClient dengan konfigurasi default
   * Menggunakan client engine (default) untuk SQLite
   * Connection URL dibaca dari DATABASE_URL di .env melalui schema.prisma
   */
  constructor() {
    super();
  }

  /**
   * Lifecycle hook - dipanggil saat module di-initialize
   * Connect ke database
   */
  async onModuleInit() {
    await this.$connect();
    console.log("✅ Database connected successfully");
  }

  /**
   * Lifecycle hook - dipanggil saat aplikasi shutdown
   * Disconnect dari database untuk clean up
   */
  async onModuleDestroy() {
    await this.$disconnect();
    console.log("👋 Database disconnected");
  }

  /**
   * Method helper untuk clean database
   * Berguna untuk testing atau reset database
   *
   * PERHATIAN: Method ini akan menghapus SEMUA data!
   * Gunakan dengan hati-hati, idealnya hanya untuk testing
   */
  async cleanDatabase() {
    await this.$transaction([
      this.favorite.deleteMany(),
      this.review.deleteMany(),
      this.recipeImage.deleteMany(),
      this.instruction.deleteMany(),
      this.ingredient.deleteMany(),
      this.recipe.deleteMany(),
      this.user.deleteMany(),
    ]);
  }
}
