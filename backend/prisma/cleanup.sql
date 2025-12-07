-- ============================================================================
-- DATABASE CLEANUP SCRIPT
-- ============================================================================
-- Script untuk menghapus semua data dari database
-- PERINGATAN: Script ini akan menghapus SEMUA data!
-- ============================================================================

-- Disable foreign key checks temporarily
SET session_replication_role = 'replica';

-- Delete all data from tables (in correct order to respect foreign keys)
DELETE FROM "Review";
DELETE FROM "Like";
DELETE FROM "Favorite";
DELETE FROM "Instruction";
DELETE FROM "Ingredient";
DELETE FROM "RecipeImage";
DELETE FROM "Recipe";
DELETE FROM "User";

-- Re-enable foreign key checks
SET session_replication_role = 'origin';

-- Reset sequences (auto-increment counters) if needed
-- Note: Prisma uses UUIDs by default, so this might not be necessary
-- But if you have any integer IDs, you can reset them here

-- Verify all tables are empty
SELECT 'Users' as table_name, COUNT(*) as count FROM "User"
UNION ALL
SELECT 'Recipes', COUNT(*) FROM "Recipe"
UNION ALL
SELECT 'RecipeImages', COUNT(*) FROM "RecipeImage"
UNION ALL
SELECT 'Ingredients', COUNT(*) FROM "Ingredient"
UNION ALL
SELECT 'Instructions', COUNT(*) FROM "Instruction"
UNION ALL
SELECT 'Favorites', COUNT(*) FROM "Favorite"
UNION ALL
SELECT 'Likes', COUNT(*) FROM "Like"
UNION ALL
SELECT 'Reviews', COUNT(*) FROM "Review";
