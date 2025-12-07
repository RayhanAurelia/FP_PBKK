// ============================================================================
// REVIEWS SERVICE
// ============================================================================
// Service untuk business logic terkait reviews (rating & comment)
// Handles: create, update, delete, getRecipeReviews, calculateAverageRating
// ============================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { UpdateReviewDto } from "./dto/update-review.dto";

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  /**
   * ========================================================================
   * CREATE REVIEW
   * ========================================================================
   * User memberikan rating dan comment untuk recipe
   *
   * @param recipeId - Recipe ID yang di-review
   * @param userId - User ID dari JWT token
   * @param createReviewDto - Review data (rating, comment)
   * @returns Created review dengan user dan recipe info
   * @throws NotFoundException - Jika recipe tidak ditemukan
   * @throws ConflictException - Jika user sudah review recipe ini
   *
   * Validasi:
   * 1. Check recipe exists
   * 2. Check user belum review recipe ini (unique constraint)
   * 3. Create review record
   * 4. Return review dengan relation user dan recipe
   *
   * Database constraint:
   * - @@unique([recipeId, userId]) -> satu user = satu review per recipe
   * - Jika sudah review, harus pakai PATCH untuk update
   */
  async createReview(
    recipeId: string,
    userId: string,
    createReviewDto: CreateReviewDto
  ) {
    // Check recipe exists
    // Pastikan recipe yang mau di-review ada di database
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, title: true },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${recipeId} not found`);
    }

    // Create review
    // Data yang disimpan: recipeId, userId, rating, comment (optional)
    const review = await this.prisma.review.create({
      data: {
        recipeId,
        userId,
        rating: createReviewDto.rating,
        comment: createReviewDto.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        recipe: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return review;
  }

  /**
   * ========================================================================
   * GET RECIPE REVIEWS
   * ========================================================================
   * Get all reviews untuk specific recipe
   *
   * @param recipeId - Recipe ID
   * @returns Array of reviews dengan user info, sorted by newest
   *
   * Return includes:
   * - Review data (id, rating, comment, timestamps)
   * - User info (id, name, avatar)
   * - Recipe info (id, title)
   *
   * Sort order:
   * - Newest first (createdAt desc)
   *
   * Public endpoint:
   * - Tidak perlu authentication
   * - Anyone bisa lihat reviews
   */
  async getRecipeReviews(recipeId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { recipeId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return reviews;
  }

  /**
   * ========================================================================
   * UPDATE REVIEW
   * ========================================================================
   * Update existing review (rating or comment)
   *
   * @param reviewId - Review ID
   * @param userId - User ID dari JWT token
   * @param updateReviewDto - Updated review data (partial)
   * @returns Updated review
   * @throws NotFoundException - Jika review tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner review
   *
   * Authorization:
   * - Hanya pembuat review yang bisa update
   * - Check userId match dengan review.userId
   *
   * Partial update:
   * - Bisa update rating saja
   * - Bisa update comment saja
   * - Bisa update keduanya
   */
  async updateReview(
    reviewId: string,
    userId: string,
    updateReviewDto: UpdateReviewDto
  ) {
    // Find review untuk check ownership
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      select: {
        id: true,
        userId: true,
        recipe: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${reviewId} not found`);
    }

    // Check ownership: hanya pembuat review yang bisa update
    if (review.userId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to update this review"
      );
    }

    // Update review
    // Hanya update field yang ada di updateReviewDto
    const updatedReview = await this.prisma.review.update({
      where: { id: reviewId },
      data: updateReviewDto,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        recipe: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return updatedReview;
  }

  /**
   * ========================================================================
   * DELETE REVIEW
   * ========================================================================
   * Hapus review dari database
   *
   * @param reviewId - Review ID
   * @param userId - User ID dari JWT token
   * @returns Success message
   * @throws NotFoundException - Jika review tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner
   *
   * Authorization:
   * - Hanya pembuat review yang bisa delete
   * - Check userId match dengan review.userId
   *
   * Cascade:
   * - Prisma akan auto-cascade delete (onDelete: Cascade di schema)
   */
  async deleteReview(reviewId: string, userId: string) {
    // Find review untuk check ownership
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      select: {
        id: true,
        userId: true,
        rating: true,
        recipe: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${reviewId} not found`);
    }

    // Check ownership: hanya pembuat review yang bisa delete
    if (review.userId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to delete this review"
      );
    }

    // Delete review
    await this.prisma.review.delete({
      where: { id: reviewId },
    });

    return {
      message: "Review deleted successfully",
      deletedReview: {
        id: review.id,
        rating: review.rating,
        recipe: review.recipe,
      },
    };
  }

  /**
   * ========================================================================
   * CALCULATE AVERAGE RATING
   * ========================================================================
   * Hitung rata-rata rating untuk recipe
   *
   * @param recipeId - Recipe ID
   * @returns Average rating (rounded to 1 decimal) dan total reviews
   *
   * Calculation:
   * - Sum all ratings
   * - Divide by count
   * - Round to 1 decimal place
   *
   * Use case:
   * - Display di recipe detail page
   * - Sort recipes by rating
   * - Show popular recipes
   *
   * Return:
   * - averageRating: number (0 if no reviews)
   * - totalReviews: number
   */
  async calculateAverageRating(recipeId: string) {
    // Aggregate query untuk hitung average dan count
    const result = await this.prisma.review.aggregate({
      where: { recipeId },
      _avg: {
        rating: true,
      },
      _count: {
        rating: true,
      },
    });

    // Round average ke 1 decimal place
    // Jika tidak ada review, return 0
    const averageRating = result._avg.rating
      ? Math.round(result._avg.rating * 10) / 10
      : 0;

    return {
      averageRating,
      totalReviews: result._count.rating,
    };
  }
}
