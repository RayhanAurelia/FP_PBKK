// ============================================================================
// REVIEWS CONTROLLER
// ============================================================================
// HTTP endpoints untuk reviews (rating & comment system)
// Handles: POST create, GET list, PATCH update, DELETE remove
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { UpdateReviewDto } from "./dto/update-review.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";

/**
 * ========================================================================
 * REVIEWS CONTROLLER
 * ========================================================================
 * Base path: /reviews
 *
 * Endpoints:
 * 1. POST   /recipes/:id/reviews      - Create review (protected)
 * 2. GET    /recipes/:id/reviews      - Get all reviews (public)
 * 3. GET    /recipes/:id/reviews/avg  - Get average rating (public)
 * 4. PATCH  /reviews/:id              - Update review (protected, owner-only)
 * 5. DELETE /reviews/:id              - Delete review (protected, owner-only)
 *
 * Authorization:
 * - Create/Update/Delete: Requires JWT authentication
 * - Get reviews/rating: Public (no auth required)
 *
 * Owner check:
 * - Update/Delete: Hanya pembuat review yang bisa modify
 * - Verified di ReviewsService methods
 */
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  /**
   * ========================================================================
   * CREATE REVIEW
   * ========================================================================
   * POST /recipes/:id/reviews
   *
   * User memberikan rating dan comment untuk recipe
   *
   * @param recipeId - Recipe ID dari URL parameter
   * @param userId - User ID dari JWT token
   * @param createReviewDto - Review data (rating, comment)
   * @returns Created review dengan user dan recipe info
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   * - User ID diambil dari JWT token
   *
   * Validation:
   * - rating: required, integer 1-5
   * - comment: optional, string
   *
   * Errors:
   * - 404: Recipe tidak ditemukan
   * - 401: Unauthorized (no token)
   *
   * Note: Users can create multiple comments per recipe
   */
  @Post("recipes/:id/reviews")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createReview(
    @Param("id") recipeId: string,
    @CurrentUser("userId") userId: string,
    @Body() createReviewDto: CreateReviewDto
  ) {
    return this.reviewsService.createReview(recipeId, userId, createReviewDto);
  }

  /**
   * ========================================================================
   * GET RECIPE REVIEWS
   * ========================================================================
   * GET /recipes/:id/reviews
   *
   * Get all reviews untuk specific recipe
   *
   * @param recipeId - Recipe ID dari URL parameter
   * @returns Array of reviews dengan user info
   *
   * Public endpoint:
   * - No authentication required
   * - Anyone bisa lihat reviews
   *
   * Sort order:
   * - Newest first (createdAt desc)
   *
   * Response includes:
   * - Review data (id, rating, comment, timestamps)
   * - User info (id, name, avatar)
   */
  @Get("recipes/:id/reviews")
  @Public()
  async getRecipeReviews(@Param("id") recipeId: string) {
    return this.reviewsService.getRecipeReviews(recipeId);
  }

  /**
   * ========================================================================
   * GET AVERAGE RATING
   * ========================================================================
   * GET /recipes/:id/reviews/average
   *
   * Get rata-rata rating untuk recipe
   *
   * @param recipeId - Recipe ID dari URL parameter
   * @returns Average rating dan total reviews
   *
   * Public endpoint:
   * - No authentication required
   *
   * Response:
   * {
   *   "averageRating": 4.5,
   *   "totalReviews": 10
   * }
   *
   * Use case:
   * - Display di recipe card
   * - Sort recipes by rating
   * - Show popular recipes
   */
  @Get("recipes/:id/reviews/average")
  @Public()
  async getAverageRating(@Param("id") recipeId: string) {
    return this.reviewsService.calculateAverageRating(recipeId);
  }

  /**
   * ========================================================================
   * UPDATE REVIEW
   * ========================================================================
   * PATCH /reviews/:id
   *
   * Update existing review (rating or comment)
   *
   * @param reviewId - Review ID dari URL parameter
   * @param userId - User ID dari JWT token
   * @param updateReviewDto - Updated review data (partial)
   * @returns Updated review
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   * - Owner-only: hanya pembuat review yang bisa update
   *
   * Partial update:
   * - Bisa update rating saja
   * - Bisa update comment saja
   * - Bisa update keduanya
   *
   * Errors:
   * - 404: Review tidak ditemukan
   * - 403: Forbidden (bukan owner)
   * - 401: Unauthorized (no token)
   */
  @Patch("reviews/:id")
  @UseGuards(JwtAuthGuard)
  async updateReview(
    @Param("id") reviewId: string,
    @CurrentUser("userId") userId: string,
    @Body() updateReviewDto: UpdateReviewDto
  ) {
    return this.reviewsService.updateReview(reviewId, userId, updateReviewDto);
  }

  /**
   * ========================================================================
   * DELETE REVIEW
   * ========================================================================
   * DELETE /reviews/:id
   *
   * Hapus review dari database
   *
   * @param reviewId - Review ID dari URL parameter
   * @param userId - User ID dari JWT token
   * @returns Success message
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   * - Owner-only: hanya pembuat review yang bisa delete
   *
   * Errors:
   * - 404: Review tidak ditemukan
   * - 403: Forbidden (bukan owner)
   * - 401: Unauthorized (no token)
   */
  @Delete("reviews/:id")
  @UseGuards(JwtAuthGuard)
  async deleteReview(
    @Param("id") reviewId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.reviewsService.deleteReview(reviewId, userId);
  }
}
