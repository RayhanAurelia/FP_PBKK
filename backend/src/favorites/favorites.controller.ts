// ============================================================================
// FAVORITES CONTROLLER
// ============================================================================
// HTTP endpoints untuk favorites (bookmark recipe system)
// Handles: POST toggle, GET user favorites, GET check status
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { FavoritesService } from "./favorites.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

/**
 * ========================================================================
 * FAVORITES CONTROLLER
 * ========================================================================
 * Base path: /favorites dan /recipes/:id/favorite
 *
 * Endpoints:
 * 1. POST /recipes/:id/favorite      - Toggle favorite (protected)
 * 2. GET  /favorites                 - Get user favorites (protected)
 * 3. GET  /recipes/:id/favorite      - Check if favorited (protected)
 *
 * Authorization:
 * - All endpoints require JWT authentication
 * - User ID diambil dari JWT token
 *
 * Toggle behavior:
 * - Jika belum favorite: add
 * - Jika sudah favorite: remove
 * - Pakai endpoint yang sama untuk on/off
 */
@Controller()
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  /**
   * ========================================================================
   * TOGGLE FAVORITE
   * ========================================================================
   * POST /recipes/:id/favorite
   *
   * Add or remove recipe dari favorites
   *
   * @param recipeId - Recipe ID dari URL parameter
   * @param userId - User ID dari JWT token
   * @returns Status (added/removed) dan favorite info
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   * - User ID diambil dari JWT token
   *
   * Toggle behavior:
   * - If not favorited: add to favorites
   * - If already favorited: remove from favorites
   *
   * Response:
   * {
   *   "action": "added" | "removed",
   *   "message": "Recipe added to favorites",
   *   "favorite": { "id": "uuid", "createdAt": "..." },
   *   "recipe": { "id": "uuid", "title": "..." }
   * }
   *
   * Use case:
   * - User klik bookmark icon
   * - Frontend toggle icon state berdasarkan response.action
   *
   * Errors:
   * - 404: Recipe tidak ditemukan
   * - 401: Unauthorized (no token)
   */
  @Post("recipes/:id/favorite")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async toggleFavorite(
    @Param("id") recipeId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.favoritesService.toggleFavorite(recipeId, userId);
  }

  /**
   * ========================================================================
   * GET USER FAVORITES
   * ========================================================================
   * GET /favorites
   *
   * Get all recipes yang di-favorite oleh current user
   *
   * @param userId - User ID dari JWT token
   * @returns Array of favorited recipes dengan full detail
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   * - Hanya bisa lihat favorites sendiri
   *
   * Response includes:
   * - Favorite info (id, createdAt)
   * - Recipe full detail
   * - Author info
   * - Counts (reviews, favorites)
   *
   * Sort order:
   * - Newest favorite first (createdAt desc)
   *
   * Use case:
   * - My Favorites page
   * - User profile favorites tab
   * - Bookmarked recipes list
   *
   * Errors:
   * - 401: Unauthorized (no token)
   */
  @Get("favorites")
  @UseGuards(JwtAuthGuard)
  async getUserFavorites(@CurrentUser("userId") userId: string) {
    return this.favoritesService.getUserFavorites(userId);
  }

  /**
   * ========================================================================
   * CHECK IF FAVORITED
   * ========================================================================
   * GET /recipes/:id/favorite
   *
   * Check apakah recipe sudah di-favorite oleh current user
   *
   * @param recipeId - Recipe ID dari URL parameter
   * @param userId - User ID dari JWT token
   * @returns Boolean status dan favorite ID (if exists)
   *
   * Protection:
   * - Requires authentication (JwtAuthGuard)
   *
   * Response:
   * {
   *   "isFavorited": true,
   *   "favoriteId": "uuid" | null
   * }
   *
   * Use case:
   * - Display correct bookmark icon state di recipe detail
   * - Show "filled heart" if isFavorited = true
   * - Show "outline heart" if isFavorited = false
   *
   * Errors:
   * - 401: Unauthorized (no token)
   */
  @Get("recipes/:id/favorite")
  @UseGuards(JwtAuthGuard)
  async checkIsFavorited(
    @Param("id") recipeId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.favoritesService.checkIsFavorited(recipeId, userId);
  }
}
