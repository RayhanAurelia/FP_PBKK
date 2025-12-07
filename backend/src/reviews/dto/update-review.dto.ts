// ============================================================================
// UPDATE REVIEW DTO
// ============================================================================
// DTO untuk validasi data saat update review
// Extends PartialType dari CreateReviewDto untuk membuat semua field optional
// ============================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateReviewDto } from "./create-review.dto";

/**
 * ========================================================================
 * UPDATE REVIEW DTO
 * ========================================================================
 * Extends PartialType(CreateReviewDto) untuk:
 * - Membuat semua field optional
 * - Reuse validasi dari CreateReviewDto
 *
 * User bisa update:
 * - rating saja
 * - comment saja
 * - rating dan comment sekaligus
 *
 * Validasi tetap sama:
 * - rating: integer 1-5
 * - comment: string (jika ada)
 *
 * Owner check:
 * - Hanya pembuat review yang bisa update
 * - Verified di ReviewsService.updateReview()
 */
export class UpdateReviewDto extends PartialType(CreateReviewDto) {}
