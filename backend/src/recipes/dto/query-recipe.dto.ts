// ============================================================================
// QUERY RECIPE DTO
// ============================================================================
// DTO untuk query parameters pada GET /recipes (pagination, filter, search)
// ============================================================================

import { IsOptional, IsInt, IsString, IsEnum, Min } from "class-validator";
import { Type } from "class-transformer";
import { Category, Difficulty } from "@prisma/client";

/**
 * QueryRecipeDto - DTO untuk query parameters
 *
 * Digunakan di GET /recipes endpoint untuk:
 * - Pagination (page, limit)
 * - Filter by category & difficulty
 * - Search by title/description
 * - Sort by various fields
 *
 * Example URLs:
 * - GET /recipes?page=1&limit=10
 * - GET /recipes?category=DINNER&difficulty=EASY
 * - GET /recipes?search=nasi goreng
 * - GET /recipes?sortBy=createdAt&sortOrder=desc
 * - GET /recipes?page=2&limit=20&category=DESSERT&search=chocolate
 *
 * All fields are optional
 */
export class QueryRecipeDto {
  /**
   * Page number for pagination
   * Optional, default: 1
   * Minimum: 1
   * Example: ?page=2
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  /**
   * Items per page
   * Optional, default: 10
   * Minimum: 1
   * Example: ?limit=20
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  /**
   * Filter by category
   * Optional
   * Must be valid Category enum
   * Options: BREAKFAST, LUNCH, DINNER, DESSERT, SNACK, BEVERAGE
   * Example: ?category=DINNER
   */
  @IsOptional()
  @IsEnum(Category)
  category?: Category;

  /**
   * Filter by difficulty
   * Optional
   * Must be valid Difficulty enum
   * Options: EASY, MEDIUM, HARD
   * Example: ?difficulty=EASY
   */
  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  /**
   * Search term for title and description
   * Optional
   * Case-insensitive search
   * Example: ?search=nasi goreng
   *
   * Implementation:
   * - Search di title field (contains)
   * - Search di description field (contains)
   * - Use OR operator
   */
  @IsOptional()
  @IsString()
  search?: string;

  /**
   * Sort by field
   * Optional, default: createdAt
   * Valid values: title, cookingTime, createdAt, viewCount
   * Example: ?sortBy=cookingTime
   */
  @IsOptional()
  @IsString()
  sortBy?: string = "createdAt";

  /**
   * Sort order
   * Optional, default: desc
   * Valid values: asc, desc
   * Example: ?sortOrder=asc
   */
  @IsOptional()
  @IsString()
  sortOrder?: "asc" | "desc" = "desc";

  /**
   * Filter by author ID
   * Optional
   * Useful untuk get recipes by specific user
   * Example: ?authorId=uuid-here
   */
  @IsOptional()
  @IsString()
  authorId?: string;
}
