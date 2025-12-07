// ============================================================================
// REVIEWS MODULE
// ============================================================================
// Module untuk reviews functionality (rating & comment system)
// Imports PrismaService untuk database operations
// ============================================================================

import { Module } from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { ReviewsController } from "./reviews.controller";
import { PrismaService } from "../prisma.service";

/**
 * ReviewsModule
 *
 * Provides:
 * - ReviewsService: Business logic untuk reviews
 * - ReviewsController: HTTP endpoints
 * - PrismaService: Database access
 *
 * Endpoints:
 * - POST   /recipes/:id/reviews      - Create review
 * - GET    /recipes/:id/reviews      - Get all reviews
 * - GET    /recipes/:id/reviews/avg  - Get average rating
 * - PATCH  /reviews/:id              - Update review
 * - DELETE /reviews/:id              - Delete review
 */
@Module({
  providers: [ReviewsService, PrismaService],
  controllers: [ReviewsController],
  exports: [ReviewsService], // Export untuk dipakai di module lain jika perlu
})
export class ReviewsModule {}
