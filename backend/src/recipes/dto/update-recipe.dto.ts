// ============================================================================
// UPDATE RECIPE DTO
// ============================================================================
// DTO untuk update existing recipe (semua fields optional)
// ============================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateRecipeDto } from "./create-recipe.dto";

/**
 * UpdateRecipeDto - DTO untuk update recipe
 *
 * Extends CreateRecipeDto dengan PartialType
 * Artinya: semua fields dari CreateRecipeDto menjadi optional
 *
 * Usage di PATCH /recipes/:id endpoint
 *
 * Benefit PartialType:
 * - Automatic inheritance dari CreateRecipeDto
 * - Semua validation rules tetap apply
 * - Fields menjadi optional (tidak perlu kirim semua fields)
 * - Code reuse & maintainability
 *
 * Example:
 * // Update only title and cookingTime
 * {
 *   title: "Updated Title",
 *   cookingTime: 45
 * }
 *
 * // Update only ingredients
 * {
 *   ingredients: [
 *     { name: "2 cups tepung terigu" },
 *     { name: "100 gram gula pasir" }
 *   ]
 * }
 *
 * Notes:
 * - User harus owner dari recipe untuk bisa update
 * - Check ownership di service layer
 * - Validate di controller dengan @UseGuards(JwtAuthGuard)
 */
export class UpdateRecipeDto extends PartialType(CreateRecipeDto) {}
