// ============================================================================
// DATABASE CLEANUP SCRIPT (Using Prisma)
// ============================================================================
// Script untuk menghapus semua data dari database menggunakan Prisma
// PERINGATAN: Script ini akan menghapus SEMUA data!
// ============================================================================

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanDatabase() {
  console.log('🗑️  Starting database cleanup...\n');

  try {
    // Delete in correct order to respect foreign key constraints
    console.log('Deleting Reviews...');
    const deletedReviews = await prisma.review.deleteMany({});
    console.log(`✅ Deleted ${deletedReviews.count} reviews`);

    console.log('Deleting Likes...');
    const deletedLikes = await prisma.like.deleteMany({});
    console.log(`✅ Deleted ${deletedLikes.count} likes`);

    console.log('Deleting Favorites...');
    const deletedFavorites = await prisma.favorite.deleteMany({});
    console.log(`✅ Deleted ${deletedFavorites.count} favorites`);

    console.log('Deleting Instructions...');
    const deletedInstructions = await prisma.instruction.deleteMany({});
    console.log(`✅ Deleted ${deletedInstructions.count} instructions`);

    console.log('Deleting Ingredients...');
    const deletedIngredients = await prisma.ingredient.deleteMany({});
    console.log(`✅ Deleted ${deletedIngredients.count} ingredients`);

    console.log('Deleting Recipe Images...');
    const deletedImages = await prisma.recipeImage.deleteMany({});
    console.log(`✅ Deleted ${deletedImages.count} recipe images`);

    console.log('Deleting Recipes...');
    const deletedRecipes = await prisma.recipe.deleteMany({});
    console.log(`✅ Deleted ${deletedRecipes.count} recipes`);

    console.log('Deleting Users...');
    const deletedUsers = await prisma.user.deleteMany({});
    console.log(`✅ Deleted ${deletedUsers.count} users`);

    console.log('\n✨ Database cleanup completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${deletedUsers.count}`);
    console.log(`   Recipes: ${deletedRecipes.count}`);
    console.log(`   Images: ${deletedImages.count}`);
    console.log(`   Ingredients: ${deletedIngredients.count}`);
    console.log(`   Instructions: ${deletedInstructions.count}`);
    console.log(`   Favorites: ${deletedFavorites.count}`);
    console.log(`   Likes: ${deletedLikes.count}`);
    console.log(`   Reviews: ${deletedReviews.count}`);

    // Verify all tables are empty
    console.log('\n🔍 Verifying cleanup...');
    const userCount = await prisma.user.count();
    const recipeCount = await prisma.recipe.count();
    const reviewCount = await prisma.review.count();
    const favoriteCount = await prisma.favorite.count();
    const likeCount = await prisma.like.count();

    if (
      userCount === 0 &&
      recipeCount === 0 &&
      reviewCount === 0 &&
      favoriteCount === 0 &&
      likeCount === 0
    ) {
      console.log('✅ All tables are empty!');
    } else {
      console.log('⚠️  Warning: Some tables still have data:');
      if (userCount > 0) console.log(`   Users: ${userCount}`);
      if (recipeCount > 0) console.log(`   Recipes: ${recipeCount}`);
      if (reviewCount > 0) console.log(`   Reviews: ${reviewCount}`);
      if (favoriteCount > 0) console.log(`   Favorites: ${favoriteCount}`);
      if (likeCount > 0) console.log(`   Likes: ${likeCount}`);
    }
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup
cleanDatabase()
  .then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Failed:', error);
    process.exit(1);
  });
