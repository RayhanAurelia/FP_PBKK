// ============================================================================
// UPLOAD SERVICE
// ============================================================================
// Service untuk handle file upload operations
// ============================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { unlink } from "fs/promises";
import { getFilePath, getFileUrl } from "./multer.config";

/**
 * UploadService - Handle file upload logic
 *
 * Responsibilities:
 * - Save uploaded file info ke database
 * - Delete file dari disk dan database
 * - Get file URL
 * - Check file ownership
 *
 * Dependencies:
 * - PrismaService: Database access
 */
@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  /**
   * ========================================================================
   * UPLOAD RECIPE IMAGE
   * ========================================================================
   * Save uploaded image info ke database
   *
   * @param recipeId - Recipe ID
   * @param filename - Nama file yang sudah di-save di disk
   * @param userId - User ID dari JWT token
   * @returns RecipeImage record
   * @throws NotFoundException - Jika recipe tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner recipe
   *
   * Flow:
   * 1. Check if recipe exists
   * 2. Check if user is owner
   * 3. Generate file URL
   * 4. Save RecipeImage record ke database
   * 5. Return created record
   */
  async uploadRecipeImage(recipeId: string, filename: string, userId: string) {
    // Check if recipe exists dan check ownership
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: {
        id: true,
        authorId: true,
        title: true,
      },
    });

    if (!recipe) {
      throw new NotFoundException(`Recipe with ID ${recipeId} not found`);
    }

    // Check ownership (only owner can upload images)
    if (recipe.authorId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to upload images for this recipe"
      );
    }

    // Generate file URL
    const imageUrl = getFileUrl(filename);

    // Save to database
    const recipeImage = await this.prisma.recipeImage.create({
      data: {
        recipeId,
        imageUrl,
      },
    });

    return {
      id: recipeImage.id,
      imageUrl: recipeImage.imageUrl,
      filename: filename, // Ambil dari parameter filename
      uploadedAt: recipeImage.createdAt,
      recipe: {
        id: recipe.id,
        title: recipe.title,
      },
    };
  }

  /**
   * ========================================================================
   * DELETE RECIPE IMAGE
   * ========================================================================
   * Delete image dari database dan disk
   *
   * @param imageId - RecipeImage ID
   * @param userId - User ID dari JWT token
   * @returns Success message
   * @throws NotFoundException - Jika image tidak ditemukan
   * @throws ForbiddenException - Jika user bukan owner
   *
   * Flow:
   * 1. Find image dengan recipe relation
   * 2. Check ownership
   * 3. Delete file dari disk
   * 4. Delete record dari database
   * 5. Return success message
   */
  async deleteRecipeImage(imageId: string, userId: string) {
    // Find image dengan recipe relation
    const image = await this.prisma.recipeImage.findUnique({
      where: { id: imageId },
      include: {
        recipe: {
          select: {
            id: true,
            authorId: true,
            title: true,
          },
        },
      },
    });

    if (!image) {
      throw new NotFoundException(`Image with ID ${imageId} not found`);
    }

    // Check ownership
    if (image.recipe.authorId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to delete this image"
      );
    }

    // Extract filename dari imageUrl
    // imageUrl format: http://localhost:3000/uploads/recipes/filename.jpg
    const filename = image.imageUrl.split("/").pop() || "";

    // Delete file dari disk
    try {
      const filePath = getFilePath(filename);
      await unlink(filePath);
    } catch (error) {
      // File mungkin sudah tidak ada, continue anyway
      console.error(`Failed to delete file: ${filename}`, error);
    }

    // Delete record dari database
    await this.prisma.recipeImage.delete({
      where: { id: imageId },
    });

    return {
      message: "Image deleted successfully",
      deletedImage: {
        id: image.id,
        filename: filename,
        recipe: {
          id: image.recipe.id,
          title: image.recipe.title,
        },
      },
    };
  }

  /**
   * ========================================================================
   * GET RECIPE IMAGES
   * ========================================================================
   * Get all images untuk specific recipe
   *
   * @param recipeId - Recipe ID
   * @returns Array of RecipeImage
   */
  async getRecipeImages(recipeId: string) {
    const images = await this.prisma.recipeImage.findMany({
      where: { recipeId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        imageUrl: true,
        createdAt: true,
      },
    });

    // Add filename to each image by extracting from imageUrl
    return images.map((image) => ({
      ...image,
      filename: image.imageUrl.split("/").pop() || "",
    }));
  }

  /**
   * ========================================================================
   * DELETE ALL RECIPE IMAGES
   * ========================================================================
   * Delete all images for a recipe (used when deleting recipe)
   *
   * @param recipeId - Recipe ID
   * @returns Count of deleted images
   *
   * Internal method, dipanggil dari RecipeService saat delete recipe
   */
  async deleteAllRecipeImages(recipeId: string) {
    // Get all images untuk recipe ini
    const images = await this.prisma.recipeImage.findMany({
      where: { recipeId },
      select: { imageUrl: true },
    });

    // Delete files dari disk
    for (const image of images) {
      try {
        // Extract filename dari imageUrl
        const filename = image.imageUrl.split("/").pop() || "";
        const filePath = getFilePath(filename);
        await unlink(filePath);
      } catch (error) {
        const filename = image.imageUrl.split("/").pop() || "";
        console.error(`Failed to delete file: ${filename}`, error);
      }
    }

    // Delete all records dari database
    const result = await this.prisma.recipeImage.deleteMany({
      where: { recipeId },
    });

    return {
      deletedCount: result.count,
    };
  }

  /**
   * ========================================================================
   * UPLOAD PRODUCT IMAGE
   * ========================================================================
   * Save uploaded product image info ke database
   *
   * @param productId - Product ID
   * @param filename - Nama file yang sudah di-save di disk
   * @param userId - User ID dari JWT token
   * @returns ProductImage record
   * @throws NotFoundException - Jika product tidak ditemukan
   * @throws ForbiddenException - Jika user bukan seller product
   */
  async uploadProductImage(productId: string, filename: string, userId: string) {
    // Check if product exists dan check ownership
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        sellerId: true,
        name: true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    // Check ownership (only seller can upload images)
    if (product.sellerId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to upload images for this product"
      );
    }

    // Generate file URL
    const imageUrl = getFileUrl(filename);

    // Check if this is the first image (make it primary)
    const existingImages = await this.prisma.productImage.count({
      where: { productId },
    });

    const isPrimary = existingImages === 0;

    // Save to database
    const productImage = await this.prisma.productImage.create({
      data: {
        productId,
        imageUrl,
        isPrimary,
      },
    });

    return {
      id: productImage.id,
      imageUrl: productImage.imageUrl,
      filename: filename,
      isPrimary: productImage.isPrimary,
      uploadedAt: productImage.createdAt,
    };
  }

  /**
   * ========================================================================
   * DELETE PRODUCT IMAGE
   * ========================================================================
   * Delete product image dari database dan disk
   *
   * @param imageId - ProductImage ID
   * @param userId - User ID dari JWT token
   * @returns Success message
   * @throws NotFoundException - Jika image tidak ditemukan
   * @throws ForbiddenException - Jika user bukan seller
   */
  async deleteProductImage(imageId: string, userId: string) {
    // Find image dengan product relation
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
      include: {
        product: {
          select: {
            id: true,
            sellerId: true,
            name: true,
          },
        },
      },
    });

    if (!image) {
      throw new NotFoundException(`Image with ID ${imageId} not found`);
    }

    // Check ownership
    if (image.product.sellerId !== userId) {
      throw new ForbiddenException(
        "You are not authorized to delete this image"
      );
    }

    // Extract filename dari imageUrl
    const filename = image.imageUrl.split("/").pop() || "";

    // Delete file dari disk
    try {
      const filePath = getFilePath(filename);
      await unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete file: ${filename}`, error);
    }

    // Delete record dari database
    await this.prisma.productImage.delete({
      where: { id: imageId },
    });

    return {
      message: "Product image deleted successfully",
      deletedImage: {
        id: image.id,
        filename: filename,
      },
    };
  }

  /**
   * ========================================================================
   * DELETE ALL PRODUCT IMAGES
   * ========================================================================
   * Delete all images for a product (used when deleting product)
   *
   * @param productId - Product ID
   * @returns Count of deleted images
   */
  async deleteAllProductImages(productId: string) {
    const images = await this.prisma.productImage.findMany({
      where: { productId },
      select: { imageUrl: true },
    });

    // Delete files dari disk
    for (const image of images) {
      try {
        const filename = image.imageUrl.split("/").pop() || "";
        const filePath = getFilePath(filename);
        await unlink(filePath);
      } catch (error) {
        const filename = image.imageUrl.split("/").pop() || "";
        console.error(`Failed to delete file: ${filename}`, error);
      }
    }

    // Delete all records dari database
    const result = await this.prisma.productImage.deleteMany({
      where: { productId },
    });

    return {
      deletedCount: result.count,
    };
  }
}
