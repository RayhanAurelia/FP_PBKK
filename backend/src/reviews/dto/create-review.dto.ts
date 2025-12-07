// ============================================================================
// CREATE REVIEW DTO
// ============================================================================
// DTO untuk validasi data saat membuat review baru
// Menggunakan class-validator untuk validasi otomatis
// ============================================================================

import { IsInt, IsString, IsOptional, Min, Max } from "class-validator";

/**
 * ========================================================================
 * CREATE REVIEW DTO
 * ========================================================================
 * Data yang dibutuhkan untuk membuat review:
 * - rating: Rating 1-5 stars (required)
 * - comment: Komentar review (optional)
 *
 * User ID dan Recipe ID diambil dari:
 * - userId: Dari JWT token (@CurrentUser decorator)
 * - recipeId: Dari URL parameter (/recipes/:id/reviews)
 *
 * Validasi:
 * - rating harus integer antara 1-5
 * - comment optional, jika ada harus string
 *
 * Constraint di database:
 * - Satu user hanya bisa review satu kali per recipe (unique constraint)
 * - Jika sudah review, harus update, tidak bisa create baru
 */
export class CreateReviewDto {
  /**
   * Rating untuk recipe (1-5 stars)
   * @example 5
   */
  @IsInt({ message: "Rating must be an integer" })
  @Min(1, { message: "Rating must be at least 1" })
  @Max(5, { message: "Rating must be at most 5" })
  rating: number;

  /**
   * Komentar review (optional)
   * Berisi feedback, kritik, atau saran dari user
   * @example "Resep sangat enak dan mudah diikuti!"
   */
  @IsOptional()
  @IsString({ message: "Comment must be a string" })
  comment?: string;
}
