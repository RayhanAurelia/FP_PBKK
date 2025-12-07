import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma.service";
import * as bcrypt from "bcrypt";

/**
 * Test Utilities untuk E2E Testing
 *
 * Fungsi-fungsi helper untuk:
 * - Setup dan teardown aplikasi test
 * - Membersihkan database test
 * - Membuat test users dan data
 */

/**
 * Membuat dan menginisialisasi NestJS application untuk testing
 *
 * @returns Promise<INestApplication> - Instance aplikasi yang siap digunakan untuk testing
 *
 * Fungsi ini:
 * - Membuat TestingModule dengan AppModule
 * - Setup ValidationPipe dengan whitelist dan transform
 * - Inisialisasi aplikasi
 */
export async function createTestingApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  // Setup global validation pipe (sama seperti di main.ts)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    })
  );

  await app.init();
  return app;
}

/**
 * Membersihkan semua data di database test
 *
 * @param prisma - Instance PrismaService
 *
 * Fungsi ini menghapus semua data dari tabel-tabel database
 * dalam urutan yang benar untuk menghindari foreign key constraint errors.
 *
 * Urutan penghapusan:
 * 1. Favorite (depends on User & Recipe)
 * 2. Review (depends on User & Recipe)
 * 3. RecipeImage (depends on Recipe)
 * 4. Instruction (depends on Recipe)
 * 5. Ingredient (depends on Recipe)
 * 6. Recipe (depends on User)
 * 7. User (no dependencies)
 */
export async function cleanDatabase(prisma: PrismaService): Promise<void> {
  // Delete dalam urutan yang benar untuk menghindari foreign key errors
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.recipeImage.deleteMany();
  await prisma.instruction.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.user.deleteMany();
}

/**
 * Interface untuk data user yang akan dibuat
 */
export interface TestUserData {
  email: string;
  password: string;
  name: string;
  avatar?: string;
}

/**
 * Membuat user di database test
 *
 * @param prisma - Instance PrismaService
 * @param userData - Data user yang akan dibuat
 * @returns Promise dengan user yang telah dibuat (termasuk id)
 *
 * Fungsi ini:
 * - Hash password menggunakan bcrypt
 * - Membuat user di database dengan isVerified=true
 * - Mengembalikan user object termasuk password asli (untuk testing login)
 */
export async function createTestUser(
  prisma: PrismaService,
  userData: TestUserData
) {
  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const user = await prisma.user.create({
    data: {
      email: userData.email,
      password: hashedPassword,
      username: userData.name,
      avatar: userData.avatar,
      isVerified: true, // Auto verify untuk testing
    },
  });

  return {
    ...user,
    password: userData.password, // Return password asli untuk testing login
  };
}

/**
 * Interface untuk data recipe yang akan dibuat
 */
export interface TestRecipeData {
  title: string;
  description: string;
  category: "BREAKFAST" | "LUNCH" | "DINNER" | "DESSERT" | "SNACK" | "BEVERAGE";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  cookingTime: number;
  servings: number;
  authorId: string;
  ingredients?: Array<{ name: string; quantity: string; unit: string }>;
  instructions?: Array<{ stepNumber: number; description: string }>;
}

/**
 * Membuat recipe di database test
 *
 * @param prisma - Instance PrismaService
 * @param recipeData - Data recipe yang akan dibuat
 * @returns Promise dengan recipe yang telah dibuat
 *
 * Fungsi ini membuat recipe lengkap dengan ingredients dan instructions.
 * Jika ingredients/instructions tidak disediakan, akan menggunakan data default.
 */
export async function createTestRecipe(
  prisma: PrismaService,
  recipeData: TestRecipeData
) {
  const recipe = await prisma.recipe.create({
    data: {
      title: recipeData.title,
      description: recipeData.description,
      category: recipeData.category,
      difficulty: recipeData.difficulty,
      cookingTime: recipeData.cookingTime,
      servings: recipeData.servings,
      authorId: recipeData.authorId,
      ingredients: {
        create: recipeData.ingredients || [
          { name: "Test Ingredient", quantity: "100", unit: "gram" },
        ],
      },
      instructions: {
        create: recipeData.instructions || [
          { stepNumber: 1, description: "Test instruction" },
        ],
      },
    },
    include: {
      ingredients: true,
      instructions: true,
      author: {
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
        },
      },
    },
  });

  return recipe;
}

/**
 * Sleep/delay utility untuk testing
 *
 * @param ms - Waktu delay dalam milliseconds
 * @returns Promise yang resolve setelah delay
 *
 * Berguna untuk testing scenarios yang memerlukan delay,
 * misalnya testing token expiration atau rate limiting.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Extract token dari Authorization header
 *
 * @param authHeader - Header Authorization dari response
 * @returns Token string tanpa prefix "Bearer "
 */
export function extractToken(authHeader: string): string {
  return authHeader.replace("Bearer ", "");
}
