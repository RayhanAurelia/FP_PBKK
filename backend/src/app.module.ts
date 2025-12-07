// ============================================================================
// APP MODULE - Root Module
// ============================================================================
// Module utama aplikasi yang mengatur semua module dan service
// ============================================================================

import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { PrismaService } from "./prisma.service";
import { AuthModule } from "./auth/auth.module";
import { RecipesModule } from "./recipes/recipes.module";
import { JwtAuthGuard } from "./auth/guards";
import { UploadModule } from "./upload/upload.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { FavoritesModule } from "./favorites/favorites.module";
import { ProductsModule } from "./products/products.module";
import { CartModule } from "./cart/cart.module";
import { OrdersModule } from "./orders/orders.module";

/**
 * AppModule - Root Module aplikasi
 *
 * Imports:
 * - ConfigModule: Load environment variables dari .env file
 *   → isGlobal: true - Available di semua module tanpa perlu import lagi
 * - AuthModule: Authentication & authorization
 * - RecipesModule: Recipe CRUD operations
 *
 * Providers:
 * - PrismaService: Database service (global)
 * - APP_GUARD (JwtAuthGuard): Global authentication guard
 *   → Semua routes protected by default
 *   → Use @Public() decorator untuk public routes
 *
 * Global JWT Guard Benefits:
 * - Security by default (protected unless explicitly public)
 * - No need @UseGuards(JwtAuthGuard) di setiap controller
 * - Cleaner code dengan @Public() decorator
 *
 * Exports:
 * - PrismaService: Export agar bisa digunakan di module lain
 */
@Module({
  imports: [
    // ConfigModule - Load environment variables
    // isGlobal: true -> tidak perlu import di setiap module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    AuthModule,
    RecipesModule,
    UploadModule,
    ReviewsModule,
    FavoritesModule,
    ProductsModule,
    CartModule,
    OrdersModule,
  ],
  providers: [
    PrismaService, // Register PrismaService sebagai provider

    // ================================================================
    // GLOBAL JWT GUARD
    // ================================================================
    // Set JwtAuthGuard sebagai global guard
    // Semua routes akan protected by default
    // Use @Public() decorator untuk public routes
    //
    // Benefits:
    // - Secure by default
    // - Explicit public routes dengan @Public()
    // - Tidak perlu @UseGuards(JwtAuthGuard) di setiap endpoint
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [
    PrismaService, // Export agar bisa digunakan di module lain
  ],
})
export class AppModule {}
