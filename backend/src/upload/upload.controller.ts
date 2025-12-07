// ============================================================================
// UPLOAD CONTROLLER
// ============================================================================
// HTTP endpoints untuk file upload operations
// ============================================================================

import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { UploadService } from "./upload.service";
import { JwtAuthGuard } from "../auth/guards";
import { CurrentUser } from "../auth/decorators";
import { multerOptions } from "./multer.config";

/**
 * UploadController - Handle file upload endpoints
 *
 * Base path: /upload
 *
 * Endpoints:
 * - POST   /upload/recipes/:id/image    - Upload recipe image (protected)
 * - GET    /upload/recipes/:id/images   - Get all recipe images (public)
 * - DELETE /upload/images/:id            - Delete recipe image (protected, owner only)
 *
 * Features:
 * - Multer file interceptor
 * - File validation (type, size)
 * - Owner-based authorization
 */
@Controller("upload")
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  /**
   * ========================================================================
   * POST /upload/avatar - Upload user avatar
   * ========================================================================
   *
   * Access: Protected (requires JWT)
   * Body: multipart/form-data dengan field "avatar"
   * Response: 201 Created dengan image URL
   *
   * Features:
   * - File interceptor dengan multer
   * - Automatic validation (type, size)
   * - Save to disk: uploads/avatars/
   * - Return imageUrl untuk disimpan di user profile
   *
   * Example response:
   * {
   *   "imageUrl": "http://localhost:3000/uploads/avatars/1234567890-abc123.jpg"
   * }
   */
  @Post("avatar")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("avatar", multerOptions))
  @HttpCode(HttpStatus.CREATED)
  async uploadAvatar(
    @UploadedFile()
    file: Express.Multer.File
  ) {
    // Generate file URL using the same helper
    const imageUrl = `http://localhost:3000/uploads/recipes/${file.filename}`;
    return { imageUrl };
  }

  /**
   * ========================================================================
   * POST /upload/recipes/:id/image - Upload recipe image
   * ========================================================================
   *
   * Access: Protected (requires JWT, owner only)
   * Params: id (recipe UUID)
   * Body: multipart/form-data dengan field "image"
   * Response: 201 Created dengan image info
   *
   * Features:
   * - File interceptor dengan multer
   * - Automatic validation (type, size)
   * - Save to disk: uploads/recipes/
   * - Save record to database
   * - Only owner can upload
   *
   * File validation:
   * - Type: image/jpeg, image/png, image/gif, image/webp
   * - Size: max 15MB
   * - Extension: jpg, jpeg, png, gif, webp
   *
   * Example request (curl):
   * curl -X POST http://localhost:3000/upload/recipes/{id}/image \
   *   -H "Authorization: Bearer <token>" \
   *   -F "image=@/path/to/image.jpg"
   *
   * Example request (Postman):
   * 1. Method: POST
   * 2. URL: http://localhost:3000/upload/recipes/{id}/image
   * 3. Headers: Authorization: Bearer <token>
   * 4. Body: form-data
   *    - Key: image (type: File)
   *    - Value: select file
   *
   * Example response:
   * {
   *   "id": "uuid",
   *   "imageUrl": "http://localhost:3000/uploads/recipes/1234567890-abc123.jpg",
   *   "filename": "1234567890-abc123.jpg",
   *   "uploadedAt": "2024-01-01T00:00:00.000Z",
   *   "recipe": {
   *     "id": "uuid",
   *     "title": "Recipe Title"
   *   }
   * }
   */
  @Post("recipes/:id/image")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("image", multerOptions))
  @HttpCode(HttpStatus.CREATED)
  async uploadRecipeImage(
    @Param("id") recipeId: string,
    @UploadedFile()
    file: Express.Multer.File,
    @CurrentUser("userId") userId: string
  ) {
    return this.uploadService.uploadRecipeImage(
      recipeId,
      file.filename,
      userId
    );
  }

  /**
   * ========================================================================
   * GET /upload/recipes/:id/images - Get all recipe images
   * ========================================================================
   *
   * Access: Public (no auth required)
   * Params: id (recipe UUID)
   * Response: 200 OK dengan array of images
   *
   * Example request:
   * GET /upload/recipes/{id}/images
   *
   * Example response:
   * [
   *   {
   *     "id": "uuid",
   *     "imageUrl": "http://localhost:3000/uploads/recipes/123.jpg",
   *     "filename": "123.jpg",
   *     "createdAt": "2024-01-01T00:00:00.000Z"
   *   }
   * ]
   */
  @Get("recipes/:id/images")
  async getRecipeImages(@Param("id") recipeId: string) {
    return this.uploadService.getRecipeImages(recipeId);
  }

  /**
   * ========================================================================
   * DELETE /upload/images/:id - Delete recipe image
   * ========================================================================
   *
   * Access: Protected (requires JWT, owner only)
   * Params: id (image UUID)
   * Response: 200 OK dengan success message
   *
   * Features:
   * - Delete file dari disk
   * - Delete record dari database
   * - Only owner can delete
   *
   * Example request:
   * DELETE /upload/images/{id}
   * Headers: Authorization: Bearer <token>
   *
   * Example response:
   * {
   *   "message": "Image deleted successfully",
   *   "deletedImage": {
   *     "id": "uuid",
   *     "filename": "123.jpg",
   *     "recipe": {
   *       "id": "uuid",
   *       "title": "Recipe Title"
   *     }
   *   }
   * }
   */
  @Delete("images/:id")
  @UseGuards(JwtAuthGuard)
  async deleteRecipeImage(
    @Param("id") imageId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.uploadService.deleteRecipeImage(imageId, userId);
  }

  /**
   * ========================================================================
   * POST /upload/products/:id/image - Upload product image
   * ========================================================================
   *
   * Access: Protected (requires JWT, seller only)
   * Params: id (product UUID)
   * Body: multipart/form-data dengan field "image"
   * Response: 201 Created dengan image info
   *
   * Features:
   * - File interceptor dengan multer
   * - Automatic validation (type, size)
   * - Save to disk: uploads/recipes/
   * - Save record to database
   * - Only seller can upload to their products
   *
   * Example request (curl):
   * curl -X POST http://localhost:3000/upload/products/{id}/image \
   *   -H "Authorization: Bearer <token>" \
   *   -F "image=@/path/to/image.jpg"
   *
   * Example response:
   * {
   *   "id": "uuid",
   *   "imageUrl": "http://localhost:3000/uploads/recipes/1234567890-abc123.jpg",
   *   "filename": "1234567890-abc123.jpg",
   *   "isPrimary": true,
   *   "uploadedAt": "2024-01-01T00:00:00.000Z"
   * }
   */
  @Post("products/:id/image")
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("image", multerOptions))
  @HttpCode(HttpStatus.CREATED)
  async uploadProductImage(
    @Param("id") productId: string,
    @UploadedFile()
    file: Express.Multer.File,
    @CurrentUser("userId") userId: string
  ) {
    return this.uploadService.uploadProductImage(
      productId,
      file.filename,
      userId
    );
  }

  /**
   * ========================================================================
   * DELETE /upload/product-images/:id - Delete product image
   * ========================================================================
   *
   * Access: Protected (requires JWT, seller only)
   * Params: id (image UUID)
   * Response: 200 OK dengan success message
   *
   * Example request:
   * DELETE /upload/product-images/{id}
   * Headers: Authorization: Bearer <token>
   */
  @Delete("product-images/:id")
  @UseGuards(JwtAuthGuard)
  async deleteProductImage(
    @Param("id") imageId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.uploadService.deleteProductImage(imageId, userId);
  }
}
