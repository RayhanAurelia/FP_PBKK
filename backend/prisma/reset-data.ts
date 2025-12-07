/**
 * ============================================================================
 * RESET DATABASE SCRIPT
 * ============================================================================
 * Script untuk menghapus semua data kecuali user ADMIN
 *
 * Usage:
 * npx ts-node prisma/reset-data.ts
 * atau
 * pnpm exec ts-node prisma/reset-data.ts
 * ============================================================================
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Starting database reset...\n");

  try {
    // 1. Get all admin users (untuk di-preserve)
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
    });

    console.log(`✅ Found ${admins.length} admin user(s) to preserve:`);
    admins.forEach((admin) => {
      console.log(`   - ${admin.username} (${admin.email})`);
    });
    console.log("");

    // 2. Delete all data in correct order (respect foreign key constraints)
    console.log("🗑️  Deleting data...\n");

    // ShippingAddress depends on Order (but has no foreign key from Order to it, so delete first)
    const deletedShippingAddresses = await prisma.shippingAddress.deleteMany(
      {}
    );
    console.log(
      `   ✓ Deleted ${deletedShippingAddresses.count} shipping addresses`
    );

    // OrderItem depends on Order and Product
    const deletedOrderItems = await prisma.orderItem.deleteMany({});
    console.log(`   ✓ Deleted ${deletedOrderItems.count} order items`);

    // Order depends on User
    const deletedOrders = await prisma.order.deleteMany({});
    console.log(`   ✓ Deleted ${deletedOrders.count} orders`);

    // CartItem depends on Cart and Product
    const deletedCartItems = await prisma.cartItem.deleteMany({});
    console.log(`   ✓ Deleted ${deletedCartItems.count} cart items`);

    // Cart depends on User
    const deletedCarts = await prisma.cart.deleteMany({});
    console.log(`   ✓ Deleted ${deletedCarts.count} carts`);

    // ProductImage depends on Product
    const deletedProductImages = await prisma.productImage.deleteMany({});
    console.log(`   ✓ Deleted ${deletedProductImages.count} product images`);

    // Product (independent table)
    const deletedProducts = await prisma.product.deleteMany({});
    console.log(`   ✓ Deleted ${deletedProducts.count} products`);

    // Review depends on User and Recipe
    const deletedReviews = await prisma.review.deleteMany({});
    console.log(`   ✓ Deleted ${deletedReviews.count} reviews`);

    // Favorite depends on User and Recipe
    const deletedFavorites = await prisma.favorite.deleteMany({});
    console.log(`   ✓ Deleted ${deletedFavorites.count} favorites`);

    // Like depends on User and Recipe
    const deletedLikes = await prisma.like.deleteMany({});
    console.log(`   ✓ Deleted ${deletedLikes.count} likes`);

    // RecipeImage depends on Recipe
    const deletedRecipeImages = await prisma.recipeImage.deleteMany({});
    console.log(`   ✓ Deleted ${deletedRecipeImages.count} recipe images`);

    // Instruction depends on Recipe
    const deletedInstructions = await prisma.instruction.deleteMany({});
    console.log(`   ✓ Deleted ${deletedInstructions.count} instructions`);

    // Ingredient depends on Recipe
    const deletedIngredients = await prisma.ingredient.deleteMany({});
    console.log(`   ✓ Deleted ${deletedIngredients.count} ingredients`);

    // Recipe depends on User
    const deletedRecipes = await prisma.recipe.deleteMany({});
    console.log(`   ✓ Deleted ${deletedRecipes.count} recipes`);

    // Delete all non-admin users
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        role: { not: "ADMIN" },
      },
    });
    console.log(`   ✓ Deleted ${deletedUsers.count} non-admin users`);

    console.log("\n✅ Database reset completed successfully!\n");
    console.log("📊 Summary:");
    console.log(`   - Admin users preserved: ${admins.length}`);
    console.log(`   - Regular users deleted: ${deletedUsers.count}`);
    console.log(`   - Recipes deleted: ${deletedRecipes.count}`);
    console.log(`   - Products deleted: ${deletedProducts.count}`);
    console.log(`   - Orders deleted: ${deletedOrders.count}`);
    console.log(
      `   - Total items cleaned: ${
        deletedOrderItems.count +
        deletedOrders.count +
        deletedCartItems.count +
        deletedCarts.count +
        deletedShippingAddresses.count +
        deletedProductImages.count +
        deletedProducts.count +
        deletedReviews.count +
        deletedFavorites.count +
        deletedLikes.count +
        deletedRecipeImages.count +
        deletedInstructions.count +
        deletedIngredients.count +
        deletedRecipes.count +
        deletedUsers.count
      }\n`
    );
  } catch (error) {
    console.error("❌ Error resetting database:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
