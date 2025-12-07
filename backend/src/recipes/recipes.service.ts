// ============================================================================
// RECIPES SERVICE
// ============================================================================
// Business logic untuk Recipe CRUD operations
// ============================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateRecipeDto, UpdateRecipeDto, QueryRecipeDto } from "./dto";
import { Prisma } from "@prisma/client";

/**
 * RecipesService - Handle recipe business logic
 *
 * Responsibilities:
 * - Create new recipes dengan nested ingredients & instructions
 * - Get recipes list dengan pagination, filter, search
 * - Get single recipe detail dengan relations
 * - Update recipe (only owner)
 * - Delete recipe (only owner)
 * - Increment view count
 *
 * Dependencies:
 * - PrismaService: Database access
 */
@Injectable()
export class RecipesService {
  constructor(private prisma: PrismaService) {}

  /**
   * ========================================================================
   * CREATE RECIPE
   * ========================================================================
   * Create new recipe dengan nested ingredients dan instructions
   *
   * @param createRecipeDto - Recipe data dari request body
   * @param authorId - User ID dari JWT token
   * @returns Created recipe dengan relations
   *
   * Flow:
   * 1. Extract ingredients dan instructions dari DTO
   * 2. Create recipe dengan nested create untuk ingredients & instructions
   * 3. Return created recipe dengan all relations
   *
   * Prisma nested create:
   * - Automatically create related records dalam single transaction
   * - No need manual foreign key management
   */
  async create(createRecipeDto: CreateRecipeDto, authorId: string) {
    const { ingredients, instructions, ...recipeData } = createRecipeDto;

    // Create recipe dengan nested ingredients dan instructions
    const recipe = await this.prisma.recipe.create({
      data: {
        ...recipeData,
        authorId, // Dari JWT token
        ingredients: {
          // Nested create untuk ingredients
          create: ingredients.map((ingredient) => ({
            name: ingredient.name,
          })),
        },
        instructions: {
          // Nested create untuk instructions
          create: instructions.map((instruction) => ({
            stepNumber: instruction.stepNumber,
            description: instruction.description,
          })),
        },
      },
      // Include relations dalam response
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        ingredients: {
          orderBy: { name: "asc" },
        },
        instructions: {
          orderBy: { stepNumber: "asc" },
        },
        images: {
          select: { id: true, imageUrl: true },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            reviews: true,
            favorites: true,
          },
        },
      },
    });

    return recipe;
  }

  /**
   * ========================================================================
   * FIND ALL RECIPES
   * ========================================================================
   * Get recipes list dengan pagination, filter, dan search
   *
   * @param query - Query parameters (page, limit, category, difficulty, search, dll)
   * @returns Object dengan data (recipes array) dan metadata (total, page, dll)
   *
   * Features:
   * - Pagination: page & limit
   * - Filter: category, difficulty, authorId
   * - Search: title & description (case-insensitive)
   * - Sort: by any field (default: createdAt desc)
   *
   * Response structure:
   * {
   *   data: Recipe[],
   *   meta: {
   *     total: number,
   *     page: number,
   *     limit: number,
   *     totalPages: number
   *   }
   * }
   */
  async findAll(query: QueryRecipeDto) {
    const {
      page = 1,
      limit = 10,
      category,
      difficulty,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      authorId,
    } = query;

    // Calculate pagination
    const skip = (page - 1) * limit;
    const take = limit;

    // Build where clause untuk filter & search
    const where: Prisma.RecipeWhereInput = {
      ...(category && { category }), // Filter by category if provided
      ...(difficulty && { difficulty }), // Filter by difficulty if provided
      ...(authorId && { authorId }), // Filter by author if provided
      ...(search && {
        // Search di title OR description
        // Note: SQLite search is case-sensitive by default
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    };

    // Build orderBy clause untuk sorting
    const orderBy: Prisma.RecipeOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    // Execute queries in parallel untuk performance
    const [recipes, total] = await Promise.all([
      // Get recipes dengan pagination
      this.prisma.recipe.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar: true,
            },
          },
          ingredients: {
            orderBy: { name: "asc" },
          },
          instructions: {
            orderBy: { stepNumber: "asc" },
          },
          images: {
            select: { id: true, imageUrl: true },
            orderBy: { createdAt: "desc" },
          },
          _count: {
            select: {
              reviews: true,
              favorites: true,
              likes: true,
            },
          },
        },
      }),
      // Get total count untuk pagination metadata
      this.prisma.recipe.count({ where }),
    ]);

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);

    return {
      data: recipes,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  /**
   * ========================================================================
   * FIND ONE RECIPE
   * ========================================================================
   * Get single recipe by ID dengan increment view count
   *
   * @param id - Recipe ID
   * @returns Recipe detail dengan all relations
   * @throws NotFoundException - Jika recipe tidak ditemukan
   *
   * Features:
   * - Include all relations (author, ingredients, instructions, reviews)
   * - Calculate average rating dari reviews
   * - Increment viewCount setiap kali diakses
   */
  async findOne(id: string) {
    // Return recipe detail WITHOUT incrementing viewCount.
    // View increments are handled explicitly via `incrementView` to avoid
    // accidental double-increments (e.g. React StrictMode calling effects twice).
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        ingredients: {
          orderBy: { name: "asc" },
        },
        instructions: {
          orderBy: { stepNumber: "asc" },
        },
        images: {
          select: { id: true, imageUrl: true },
          orderBy: { createdAt: "desc" },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            reviews: true,
            favorites: true,
            likes: true,
          },
        },
      },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${id} not found`);
    }

    return recipe;
  }

  /**
   * Toggle like for a recipe by a user. Returns the action performed and updated like count.
   */
  async toggleLike(userId: string, recipeId: string) {
    // ensure recipe exists
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    });
    if (!recipe)
      throw new NotFoundException(`Recipe with ID ${recipeId} not found`);

    const existing = await this.prisma.like.findUnique({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    });

    if (existing) {
      // remove like
      await this.prisma.like.delete({ where: { id: existing.id } });
      const counts = await this.prisma.recipe.findUnique({
        where: { id: recipeId },
        select: {
          _count: { select: { likes: true } },
        },
      });
      return { action: "removed", likes: counts?._count?.likes ?? 0 };
    }

    // create like
    await this.prisma.like.create({ data: { userId, recipeId } });
    const counts = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: {
        _count: { select: { likes: true } },
      },
    });
    return { action: "added", likes: counts?._count?.likes ?? 0 };
  }

  /**
   * Check whether a given user has liked a recipe
   */
  async isLiked(userId: string, recipeId: string) {
    const existing = await this.prisma.like.findUnique({
      where: { userId_recipeId: { userId, recipeId } },
    });
    return Boolean(existing);
  }

  /**
   * Increment view count for a recipe and return the updated recipe
   */
  async incrementView(id: string) {
    try {
      const updated = await this.prisma.recipe.update({
        where: { id },
        data: { viewCount: { increment: 1 } },
        include: {
          _count: { select: { reviews: true, favorites: true } },
          images: { select: { id: true, imageUrl: true } },
        },
      });
      return updated;
    } catch (err) {
      throw new NotFoundException(`Recipe with ID ${id} not found`);
    }
  }

  /**
   * Reset viewCount for all recipes to 0 (dev utility)
   */
  async resetViews() {
    // Only run in non-production for safety
    if (process.env.NODE_ENV === "production") {
      throw new ForbiddenException("Cannot reset views in production");
    }
    await this.prisma.recipe.updateMany({ data: { viewCount: 0 } });
    return { message: "All recipe view counts reset to 0" };
  }

  /**
   * ========================================================================
   * UPDATE RECIPE
   * ========================================================================
   * Update existing recipe (only owner can update)
   *
   * @param id - Recipe ID
   * @param updateRecipeDto - Updated data
   * @param userId - User ID dari JWT token
   * @returns Updated recipe dengan relations
   * @throws NotFoundException - Jika recipe tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner
   *
   * Flow:
   * 1. Check if recipe exists
   * 2. Check if user is owner
   * 3. If updating ingredients/instructions, delete old ones first
   * 4. Update recipe dengan nested create untuk new ingredients/instructions
   * 5. Return updated recipe
   *
   * Notes:
   * - User harus owner atau admin untuk update
   * - Ingredients & instructions di-replace completely (not merge)
   */
  async update(id: string, updateRecipeDto: UpdateRecipeDto, userId: string) {
    // Check if recipe exists dan check ownership
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: { author: true },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${id} not found`);
    }

    // Check ownership (only owner can update)
    if (recipe.authorId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to update this recipe"
      );
    }

    // Extract nested data
    const ingredients = (updateRecipeDto as any).ingredients;
    const instructions = (updateRecipeDto as any).instructions;

    // Remove ingredients and instructions from update data
    const { title, description, category, difficulty, cookingTime, servings } =
      updateRecipeDto;

    // Prepare update data (only basic fields, exclude nested arrays)
    const updateData: Prisma.RecipeUpdateInput = {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(category !== undefined && { category }),
      ...(difficulty !== undefined && { difficulty }),
      ...(cookingTime !== undefined && { cookingTime }),
      ...(servings !== undefined && { servings }),
    };

    // If updating ingredients, delete old ones dan create new ones
    if (ingredients) {
      updateData.ingredients = {
        deleteMany: {}, // Delete all existing ingredients
        create: ingredients.map((ingredient) => ({
          name: ingredient.name,
        })),
      };
    }

    // If updating instructions, delete old ones dan create new ones
    if (instructions) {
      updateData.instructions = {
        deleteMany: {}, // Delete all existing instructions
        create: instructions.map((instruction) => ({
          stepNumber: instruction.stepNumber,
          description: instruction.description,
        })),
      };
    }

    // Update recipe
    const updatedRecipe = await this.prisma.recipe.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
        ingredients: {
          orderBy: { name: "asc" },
        },
        instructions: {
          orderBy: { stepNumber: "asc" },
        },
        images: {
          select: { id: true, imageUrl: true },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            reviews: true,
            favorites: true,
          },
        },
      },
    });

    return updatedRecipe;
  }

  /**
   * ========================================================================
   * DELETE RECIPE
   * ========================================================================
   * Delete recipe (only owner can delete)
   *
   * @param id - Recipe ID
   * @param userId - User ID dari JWT token
   * @returns Success message
   * @throws NotFoundException - Jika recipe tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner
   *
   * Flow:
   * 1. Check if recipe exists
   * 2. Check if user is owner
   * 3. Delete recipe (cascade delete akan handle related records)
   * 4. Return success message
   *
   * Cascade delete akan automatically delete:
   * - Ingredients
   * - Instructions
   * - Reviews
   * - Favorites
   * - RecipeImages
   */
  async remove(id: string, userId: string) {
    // Check if recipe exists dan check ownership
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      select: {
        id: true,
        authorId: true,
        title: true,
      },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${id} not found`);
    }

    // Check ownership (only owner can delete)
    if (recipe.authorId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to delete this recipe"
      );
    }

    // Delete recipe (cascade delete akan handle related records)
    await this.prisma.recipe.delete({
      where: { id },
    });

    return {
      message: "Recipe deleted successfully",
      deletedRecipe: {
        id: recipe.id,
        title: recipe.title,
      },
    };
  }
}
