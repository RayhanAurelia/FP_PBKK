// ============================================================================
// RECIPES CONTROLLER
// ============================================================================
// HTTP endpoints untuk Recipe CRUD operations
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { RecipesService } from "./recipes.service";
import { CreateRecipeDto, UpdateRecipeDto, QueryRecipeDto } from "./dto";
import { JwtAuthGuard } from "../auth/guards";
import { CurrentUser, Public } from "../auth/decorators";

/**
 * RecipesController - Handle recipe HTTP endpoints
 *
 * Base path: /recipes
 *
 * Endpoints:
 * - POST   /recipes          - Create recipe (protected)
 * - GET    /recipes          - Get all recipes (public)
 * - GET    /recipes/:id      - Get recipe by ID (public)
 * - PATCH  /recipes/:id      - Update recipe (protected, owner only)
 * - DELETE /recipes/:id      - Delete recipe (protected, owner only)
 *
 * Authentication:
 * - POST, PATCH, DELETE membutuhkan JWT token
 * - GET endpoints public (tidak perlu auth)
 *
 * Authorization:
 * - UPDATE & DELETE hanya bisa dilakukan oleh owner recipe
 * - Check di service layer
 */
@Controller("recipes")
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  /**
   * ========================================================================
   * POST /recipes - Create new recipe
   * ========================================================================
   *
   * Access: Protected (requires JWT)
   * Body: CreateRecipeDto (title, description, category, dll)
   * Response: 201 Created dengan recipe object
   *
   * Flow:
   * 1. Validate request body dengan CreateRecipeDto
   * 2. Extract user ID dari JWT token (@CurrentUser)
   * 3. Call service.create() dengan DTO dan authorId
   * 4. Return created recipe
   *
   * Example request:
   * POST /recipes
   * Headers: Authorization: Bearer <token>
   * Body:
   * {
   *   "title": "Nasi Goreng Spesial",
   *   "description": "Nasi goreng dengan bumbu rempah...",
   *   "category": "DINNER",
   *   "difficulty": "EASY",
   *   "cookingTime": 20,
   *   "servings": 2,
   *   "ingredients": [
   *     { "name": "Nasi putih", "quantity": "2", "unit": "piring" }
   *   ],
   *   "instructions": [
   *     { "stepNumber": 1, "description": "Panaskan minyak..." }
   *   ]
   * }
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createRecipeDto: CreateRecipeDto,
    @CurrentUser("userId") userId: string
  ) {
    return this.recipesService.create(createRecipeDto, userId);
  }

  /**
   * ========================================================================
   * GET /recipes - Get all recipes dengan pagination & filter
   * ========================================================================
   *
   * Access: Public (no auth required)
   * Query params: page, limit, category, difficulty, search, sortBy, sortOrder
   * Response: 200 OK dengan { data: Recipe[], meta: {...} }
   *
   * Features:
   * - Pagination: ?page=1&limit=10
   * - Filter: ?category=DINNER&difficulty=EASY
   * - Search: ?search=nasi goreng
   * - Sort: ?sortBy=createdAt&sortOrder=desc
   * - Author filter: ?authorId=uuid
   *
   * Example requests:
   * - GET /recipes
   * - GET /recipes?page=1&limit=10
   * - GET /recipes?category=DINNER
   * - GET /recipes?search=chocolate&difficulty=EASY
   * - GET /recipes?sortBy=viewCount&sortOrder=desc
   *
   * Example response:
   * {
   *   "data": [
   *     {
   *       "id": "uuid",
   *       "title": "Nasi Goreng",
   *       "description": "...",
   *       "author": { "id": "uuid", "name": "John Doe" },
   *       "ingredients": [...],
   *       "instructions": [...],
   *       "_count": { "reviews": 5, "favorites": 10 }
   *     }
   *   ],
   *   "meta": {
   *     "total": 100,
   *     "page": 1,
   *     "limit": 10,
   *     "totalPages": 10
   *   }
   * }
   */
  @Get()
  @Public()
  findAll(@Query() query: QueryRecipeDto) {
    return this.recipesService.findAll(query);
  }

  /**
   * GET /recipes/:id/like - Check whether current user liked this recipe
   */
  @Get(":id/like")
  @UseGuards(JwtAuthGuard)
  async isLiked(
    @Param("id") id: string,
    @CurrentUser("userId") userId: string
  ) {
    return { isLiked: await this.recipesService.isLiked(userId, id) };
  }

  /**
   * POST /recipes/:id/like - Toggle like for current user
   */
  @Post(":id/like")
  @UseGuards(JwtAuthGuard)
  async toggleLike(
    @Param("id") id: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.recipesService.toggleLike(userId, id);
  }

  /**
   * ========================================================================
   * GET /recipes/:id - Get recipe detail by ID
   * ========================================================================
   *
   * Access: Public (no auth required)
   * Params: id (recipe UUID)
   * Response: 200 OK dengan recipe detail
   * Errors: 404 Not Found jika recipe tidak ada
   *
   * Features:
   * - Include all relations (author, ingredients, instructions, reviews)
   * - Auto increment view count
   * - Show review count dan favorite count
   *
   * Example request:
   * GET /recipes/550e8400-e29b-41d4-a716-446655440000
   *
   * Example response:
   * {
   *   "id": "uuid",
   *   "title": "Nasi Goreng Spesial",
   *   "description": "...",
   *   "category": "DINNER",
   *   "difficulty": "EASY",
   *   "cookingTime": 20,
   *   "servings": 2,
   *   "viewCount": 150,
   *   "author": {
   *     "id": "uuid",
   *     "name": "John Doe",
   *     "email": "john@example.com",
   *     "avatar": null
   *   },
   *   "ingredients": [
   *     { "id": "uuid", "name": "Nasi putih", "quantity": "2", "unit": "piring" }
   *   ],
   *   "instructions": [
   *     { "id": "uuid", "stepNumber": 1, "description": "Panaskan minyak..." }
   *   ],
   *   "reviews": [
   *     {
   *       "id": "uuid",
   *       "rating": 5,
   *       "comment": "Enak banget!",
   *       "user": { "id": "uuid", "name": "Jane" }
   *     }
   *   ],
   *   "_count": { "reviews": 5, "favorites": 10 },
   *   "createdAt": "2024-01-01T00:00:00.000Z",
   *   "updatedAt": "2024-01-01T00:00:00.000Z"
   * }
   */
  @Get(":id")
  @Public()
  findOne(@Param("id") id: string) {
    return this.recipesService.findOne(id);
  }

  /**
   * POST /recipes/:id/view - Increment view count for a recipe
   * Access: Public
   */
  @Post(":id/view")
  @Public()
  async incrementView(@Param("id") id: string) {
    return this.recipesService.incrementView(id);
  }

  /**
   * POST /recipes/reset-views - Reset all recipes viewCount to 0 (dev only)
   */
  @Post("reset-views")
  async resetViews() {
    return this.recipesService.resetViews();
  }

  /**
   * ========================================================================
   * PATCH /recipes/:id - Update recipe
   * ========================================================================
   *
   * Access: Protected (requires JWT, owner only)
   * Params: id (recipe UUID)
   * Body: UpdateRecipeDto (partial update)
   * Response: 200 OK dengan updated recipe
   * Errors:
   * - 401 Unauthorized jika tidak ada token
   * - 403 Forbidden jika bukan owner
   * - 404 Not Found jika recipe tidak ada
   *
   * Features:
   * - Partial update (hanya kirim fields yang ingin diupdate)
   * - Update nested ingredients/instructions (replace completely)
   * - Only owner can update
   *
   * Example request:
   * PATCH /recipes/550e8400-e29b-41d4-a716-446655440000
   * Headers: Authorization: Bearer <token>
   * Body:
   * {
   *   "title": "Updated Title",
   *   "cookingTime": 30
   * }
   *
   * Or update dengan nested data:
   * {
   *   "title": "Updated Title",
   *   "ingredients": [
   *     { "name": "2 cups tepung terigu" },
   *     { "name": "100 gram gula pasir" }
   *   ]
   * }
   */
  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  update(
    @Param("id") id: string,
    @Body() updateRecipeDto: UpdateRecipeDto,
    @CurrentUser("userId") userId: string
  ) {
    return this.recipesService.update(id, updateRecipeDto, userId);
  }

  /**
   * ========================================================================
   * DELETE /recipes/:id - Delete recipe
   * ========================================================================
   *
   * Access: Protected (requires JWT, owner only)
   * Params: id (recipe UUID)
   * Response: 200 OK dengan success message
   * Errors:
   * - 401 Unauthorized jika tidak ada token
   * - 403 Forbidden jika bukan owner
   * - 404 Not Found jika recipe tidak ada
   *
   * Features:
   * - Only owner can delete
   * - Cascade delete related records (ingredients, instructions, reviews, favorites)
   *
   * Example request:
   * DELETE /recipes/550e8400-e29b-41d4-a716-446655440000
   * Headers: Authorization: Bearer <token>
   *
   * Example response:
   * {
   *   "message": "Recipe deleted successfully",
   *   "deletedRecipe": {
   *     "id": "550e8400-e29b-41d4-a716-446655440000",
   *     "title": "Nasi Goreng Spesial"
   *   }
   * }
   */
  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  remove(@Param("id") id: string, @CurrentUser("userId") userId: string) {
    return this.recipesService.remove(id, userId);
  }
}
