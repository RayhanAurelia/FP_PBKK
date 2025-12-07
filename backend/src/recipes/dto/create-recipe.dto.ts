// ============================================================================
// CREATE RECIPE DTO
// ============================================================================
// Data Transfer Object untuk create recipe dengan nested ingredients & instructions
// ============================================================================

import {
  IsString,
  IsEnum,
  IsInt,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
  MaxLength,
} from "class-validator";
import { Type } from "class-transformer";
import { Category, Difficulty } from "@prisma/client";

/**
 * IngredientDto - DTO untuk single ingredient
 *
 * Digunakan sebagai nested object dalam CreateRecipeDto
 *
 * Validation:
 * - name: required, max 500 chars (sudah include quantity dan unit)
 *
 * Example:
 * - "2 cups tepung terigu"
 * - "100 gram gula pasir"
 * - "3 siung bawang putih"
 */
export class IngredientDto {
  /**
   * Nama ingredient dengan quantity dan unit
   * Example: "2 cups tepung terigu", "100 gram gula pasir", "3 siung bawang putih"
   */
  @IsString()
  @MaxLength(500)
  name: string;
}

/**
 * InstructionDto - DTO untuk single instruction step
 *
 * Digunakan sebagai nested object dalam CreateRecipeDto
 *
 * Validation:
 * - stepNumber: required, positive integer
 * - description: required, max 500 chars
 */
export class InstructionDto {
  /**
   * Step number (urutan langkah)
   * Example: 1, 2, 3
   */
  @IsInt()
  @Min(1)
  stepNumber: number;

  /**
   * Description/detail langkah
   * Example: "Panaskan minyak dalam wajan dengan api sedang"
   */
  @IsString()
  @MaxLength(2000)
  description: string;
}

/**
 * CreateRecipeDto - DTO untuk create new recipe
 *
 * Digunakan di POST /recipes endpoint
 *
 * Flow:
 * 1. Validate semua fields
 * 2. Create recipe di database
 * 3. Create related ingredients dan instructions
 * 4. Return created recipe dengan relations
 *
 * Notes:
 * - authorId akan diambil dari JWT token (@CurrentUser)
 * - Tidak perlu dikirim dari client
 */
export class CreateRecipeDto {
  /**
   * Recipe title
   * Required, max 500 chars
   * Example: "Nasi Goreng Spesial"
   */
  @IsString()
  @MaxLength(500)
  title: string;

  /**
   * Recipe description
   * Required, max 5000 chars
   * Example: "Nasi goreng khas Indonesia dengan bumbu rempah yang kaya..."
   */
  @IsString()
  @MaxLength(5000)
  description: string;

  /**
   * Recipe category
   * Required, must be valid enum value
   * Options: BREAKFAST, LUNCH, DINNER, DESSERT, SNACK, BEVERAGE
   * Example: "DINNER"
   */
  @IsEnum(Category)
  category: Category;

  /**
   * Recipe difficulty level
   * Required, must be valid enum value
   * Options: EASY, MEDIUM, HARD
   * Example: "EASY"
   */
  @IsEnum(Difficulty)
  difficulty: Difficulty;

  /**
   * Cooking time in minutes
   * Required, positive integer
   * Example: 30 (means 30 minutes)
   */
  @IsInt()
  @Min(1)
  cookingTime: number;

  /**
   * Number of servings
   * Required, positive integer
   * Example: 4 (serves 4 people)
   */
  @IsInt()
  @Min(1)
  servings: number;

  /**
   * Array of ingredients
   * Required, must be array of IngredientDto
   * Minimum 1 ingredient required
   *
   * Example:
   * [
   *   { name: "Nasi putih", quantity: "2", unit: "piring" },
   *   { name: "Bawang merah", quantity: "3", unit: "siung" }
   * ]
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IngredientDto)
  ingredients: IngredientDto[];

  /**
   * Array of instructions
   * Required, must be array of InstructionDto
   * Minimum 1 instruction required
   *
   * Example:
   * [
   *   { stepNumber: 1, description: "Panaskan minyak..." },
   *   { stepNumber: 2, description: "Tumis bawang..." }
   * ]
   */
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InstructionDto)
  instructions: InstructionDto[];
}
