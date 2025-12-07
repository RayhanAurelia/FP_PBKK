// Script to delete all recipes and related data (keep users)
import { PrismaClient } from "@prisma/client";
import { unlink } from "fs/promises";
import { join } from "path";
import { readdirSync } from "fs";

/**
 * Construct Prisma client with optional Prisma Accelerate or adapter support.
 * If `PRISMA_ACCELERATE_URL` is present the client will use it; otherwise
 * a default PrismaClient is returned (it will read datasources from
 * environment / prisma.config.ts).
 */
function createPrismaClient() {
  if (process.env.PRISMA_ACCELERATE_URL) {
    // `accelerateUrl` may not be present in the TypeScript types yet — cast to `any`.
    return new PrismaClient({
      accelerateUrl: process.env.PRISMA_ACCELERATE_URL,
    } as any);
  }
  return new PrismaClient();
}

const prisma = createPrismaClient();

async function deleteAllRecipes() {
  try {
    console.log("🗑️  Starting to delete all recipes...\n");

    // 1. Delete all uploaded recipe images from disk
    console.log("📂 Deleting uploaded images from disk...");
    const uploadsDir = join(__dirname, "uploads", "recipes");
    try {
      const files = readdirSync(uploadsDir);
      let deletedFiles = 0;
      for (const file of files) {
        try {
          await unlink(join(uploadsDir, file));
          deletedFiles++;
        } catch (error) {
          console.error(`   Failed to delete ${file}`);
        }
      }
      console.log(`   ✅ Deleted ${deletedFiles} image files\n`);
    } catch (error) {
      console.log("   ⚠️  No images found or directory not accessible\n");
    }

    // 2. Delete all reviews (foreign key constraint)
    console.log("💬 Deleting all reviews...");
    const deletedReviews = await prisma.review.deleteMany({});
    console.log(`   ✅ Deleted ${deletedReviews.count} reviews\n`);

    // 3. Delete all favorites (foreign key constraint)
    console.log("⭐ Deleting all favorites...");
    const deletedFavorites = await prisma.favorite.deleteMany({});
    console.log(`   ✅ Deleted ${deletedFavorites.count} favorites\n`);

    // 4. Delete all recipe images (foreign key constraint)
    console.log("🖼️  Deleting all recipe images from database...");
    const deletedImages = await prisma.recipeImage.deleteMany({});
    console.log(`   ✅ Deleted ${deletedImages.count} image records\n`);

    // 5. Delete all instructions (foreign key constraint)
    console.log("📝 Deleting all instructions...");
    const deletedInstructions = await prisma.instruction.deleteMany({});
    console.log(`   ✅ Deleted ${deletedInstructions.count} instructions\n`);

    // 6. Delete all ingredients (foreign key constraint)
    console.log("🥕 Deleting all ingredients...");
    const deletedIngredients = await prisma.ingredient.deleteMany({});
    console.log(`   ✅ Deleted ${deletedIngredients.count} ingredients\n`);

    // 7. Finally delete all recipes
    console.log("🍳 Deleting all recipes...");
    const deletedRecipes = await prisma.recipe.deleteMany({});
    console.log(`   ✅ Deleted ${deletedRecipes.count} recipes\n`);

    console.log("═══════════════════════════════════════");
    console.log("✨ All recipes deleted successfully!");
    console.log("═══════════════════════════════════════");
    console.log("\n📊 Summary:");
    console.log(`   - Recipes: ${deletedRecipes.count}`);
    console.log(`   - Ingredients: ${deletedIngredients.count}`);
    console.log(`   - Instructions: ${deletedInstructions.count}`);
    console.log(`   - Images: ${deletedImages.count}`);
    console.log(`   - Reviews: ${deletedReviews.count}`);
    console.log(`   - Favorites: ${deletedFavorites.count}`);
    console.log("\n✅ Users are preserved!\n");
  } catch (error) {
    console.error("❌ Error deleting recipes:", error);
  } finally {
    await prisma.$disconnect();
  }
}

deleteAllRecipes();
