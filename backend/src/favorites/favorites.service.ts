// ============================================================================
// FAVORITES SERVICE
// ============================================================================
// Service untuk business logic terkait favorites (bookmark recipe)
// Handles: toggleFavorite, getUserFavorites, checkIsFavorited
// ============================================================================

import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma.service";

@Injectable()
export class FavoritesService {
  constructor(private prisma: PrismaService) {}

  /**
   * ========================================================================
   * TOGGLE FAVORITE
   * ========================================================================
   * Add or remove recipe dari favorites user
   *
   * @param recipeId - Recipe ID
   * @param userId - User ID dari JWT token
   * @returns Status (added or removed) dan favorite info
   * @throws NotFoundException - Jika recipe tidak ditemukan
   *
   * Logic:
   * 1. Check recipe exists
   * 2. Check apakah sudah di-favorite
   * 3. Jika sudah: remove dari favorites
   * 4. Jika belum: add ke favorites
   *
   * Database constraint:
   * - @@unique([userId, recipeId]) -> satu user tidak bisa favorite recipe yang sama 2x
   *
   * Use case:
   * - User klik "bookmark" icon
   * - Toggle on/off dengan endpoint yang sama
   */
  async toggleFavorite(recipeId: string, userId: string) {
    // Check recipe exists
    // Pastikan recipe yang mau di-favorite ada di database
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, title: true },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${recipeId} not found`);
    }

    // Check apakah sudah di-favorite
    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    });

    // Jika sudah favorite: remove
    if (existingFavorite) {
      await this.prisma.favorite.delete({
        where: {
          id: existingFavorite.id,
        },
      });

      return {
        action: "removed",
        message: "Recipe removed from favorites",
        recipe: {
          id: recipe.id,
          title: recipe.title,
        },
      };
    }

    // Jika belum favorite: add
    const favorite = await this.prisma.favorite.create({
      data: {
        userId,
        recipeId,
      },
    });

    return {
      action: "added",
      message: "Recipe added to favorites",
      favorite: {
        id: favorite.id,
        createdAt: favorite.createdAt,
      },
      recipe: {
        id: recipe.id,
        title: recipe.title,
      },
    };
  }

  /**
   * ========================================================================
   * GET USER FAVORITES
   * ========================================================================
   * Get all recipes yang di-favorite oleh user
   *
   * @param userId - User ID dari JWT token
   * @returns Array of favorited recipes dengan full detail
   *
   * Return includes:
   * - Favorite info (id, createdAt)
   * - Recipe full detail (title, description, category, dll)
   * - Author info (name, email, avatar)
   * - Counts (reviews, favorites)
   *
   * Sort order:
   * - Newest favorite first (createdAt desc)
   *
   * Use case:
   * - My Favorites page
   * - User profile favorites tab
   */
  async getUserFavorites(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      include: {
        recipe: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
                email: true,
                avatar: true,
              },
            },
            _count: {
              select: {
                reviews: true,
                favorites: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return favorites;
  }

  /**
   * ========================================================================
   * CHECK IS FAVORITED
   * ========================================================================
   * Check apakah recipe sudah di-favorite oleh user
   *
   * @param recipeId - Recipe ID
   * @param userId - User ID dari JWT token
   * @returns Boolean (true if favorited, false if not)
   *
   * Use case:
   * - Display status bookmark icon di UI
   * - Show "filled heart" if favorited
   * - Show "outline heart" if not favorited
   *
   * Endpoint dapat public atau protected:
   * - Jika protected: return boolean untuk current user
   * - Jika public: perlu pass userId sebagai query param
   */
  async checkIsFavorited(recipeId: string, userId: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    });

    return {
      isFavorited: !!favorite, // Convert to boolean
      favoriteId: favorite?.id || null,
    };
  }
}
