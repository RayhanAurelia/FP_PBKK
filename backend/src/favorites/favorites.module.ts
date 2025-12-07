// ============================================================================
// FAVORITES MODULE
// ============================================================================
// Module untuk favorites functionality (bookmark recipe system)
// Imports PrismaService untuk database operations
// ============================================================================

import { Module } from "@nestjs/common";
import { FavoritesService } from "./favorites.service";
import { FavoritesController } from "./favorites.controller";
import { PrismaService } from "../prisma.service";

/**
 * FavoritesModule
 *
 * Provides:
 * - FavoritesService: Business logic untuk favorites
 * - FavoritesController: HTTP endpoints
 * - PrismaService: Database access
 *
 * Endpoints:
 * - POST /recipes/:id/favorite   - Toggle favorite
 * - GET  /favorites              - Get user favorites
 * - GET  /recipes/:id/favorite   - Check if favorited
 */
@Module({
  providers: [FavoritesService, PrismaService],
  controllers: [FavoritesController],
  exports: [FavoritesService], // Export untuk dipakai di module lain jika perlu
})
export class FavoritesModule {}
