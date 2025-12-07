// ============================================================================
// DATABASE SEED SCRIPT
// ============================================================================
// Script ini untuk populate database dengan sample data untuk testing
// Jalankan dengan: pnpm exec prisma db seed
// ============================================================================

import { PrismaClient, ProductCategory } from "@prisma/client";
import * as bcrypt from "bcrypt";

/**
 * Create Prisma client with optional Prisma Accelerate or adapter support.
 *
 * - If `PRISMA_ACCELERATE_URL` is set, pass it as `accelerateUrl` to PrismaClient.
 * - If you want to use a direct adapter, import and instantiate the adapter
 *   then pass it as `adapter: new YourAdapter(...)` to the PrismaClient constructor.
 *
 * Examples (pseudo):
 *   // Accelerate
 *   new PrismaClient({ accelerateUrl: process.env.PRISMA_ACCELERATE_URL })
 *
 *   // Adapter (requires an adapter package and proper import)
 *   import { SomeAdapter } from '@prisma/adapter-yourdb'
 *   new PrismaClient({ adapter: new SomeAdapter({ url: process.env.DATABASE_URL }) })
 */
function createPrismaClient() {
  if (process.env.PRISMA_ACCELERATE_URL) {
    // `accelerateUrl` may not be present in the TypeScript types yet — cast to `any`.
    return new PrismaClient({
      accelerateUrl: process.env.PRISMA_ACCELERATE_URL,
    } as any);
  }

  // Default: plain PrismaClient (reads datasource from environment / prisma.config.ts)
  return new PrismaClient();
}

const prisma = createPrismaClient();

/**
 * Main seed function
 * Populate database dengan sample users dan recipes
 */
async function main() {
  console.log("🌱 Starting database seeding...");
  console.log("");

  // ============================================================================
  // 1. CREATE SAMPLE USERS
  // ============================================================================
  console.log("👤 Creating sample users...");

  // Hash password untuk semua users (password: "password123")
  const hashedPassword = await bcrypt.hash("password123", 10);

  // User 1: Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@recipehub.com" },
    update: {},
    create: {
      email: "admin@recipehub.com",
      username: "admin",
      password: hashedPassword,
      role: "ADMIN",
      isVerified: true,
    },
  });
  console.log(`   ✅ Admin created: ${admin.email}`);

  // User 2: Regular User 1
  const user1 = await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {},
    create: {
      email: "john@example.com",
      username: "john_doe",
      password: hashedPassword,
      role: "USER",
      isVerified: true,
    },
  });
  console.log(`   ✅ User created: ${user1.email}`);

  // User 3: Regular User 2
  const user2 = await prisma.user.upsert({
    where: { email: "jane@example.com" },
    update: {},
    create: {
      email: "jane@example.com",
      username: "jane_smith",
      password: hashedPassword,
      role: "USER",
      isVerified: true,
    },
  });
  console.log(`   ✅ User created: ${user2.email}`);

  console.log("");

  // ============================================================================
  // 2. CREATE SAMPLE RECIPES
  // ============================================================================
  console.log("🍳 Creating sample recipes...");

  // Recipe 1: Nasi Goreng
  const recipe1 = await prisma.recipe.create({
    data: {
      title: "Nasi Goreng Spesial",
      description:
        "Nasi goreng khas Indonesia dengan bumbu rempah yang kaya, dilengkapi dengan telur mata sapi dan kerupuk.",
      category: "DINNER",
      difficulty: "EASY",
      cookingTime: 20,
      servings: 2,
      authorId: user1.id,
      ingredients: {
        create: [
          { name: "Nasi putih 2 piring" },
          { name: "Bawang merah 3 siung" },
          { name: "Bawang putih 2 siung" },
          { name: "Kecap manis 2 sdm" },
          { name: "Telur 2 butir" },
          { name: "Ayam fillet 100 gram" },
        ],
      },
      instructions: {
        create: [
          {
            stepNumber: 1,
            description: "Panaskan minyak dalam wajan dengan api sedang",
          },
          {
            stepNumber: 2,
            description: "Tumis bawang merah dan bawang putih hingga harum",
          },
          {
            stepNumber: 3,
            description: "Masukkan ayam, masak hingga berubah warna",
          },
          {
            stepNumber: 4,
            description: "Tambahkan nasi putih, aduk rata",
          },
          {
            stepNumber: 5,
            description: "Tuang kecap manis, aduk hingga merata",
          },
          {
            stepNumber: 6,
            description: "Ceplok telur di wajan terpisah untuk topping",
          },
          {
            stepNumber: 7,
            description: "Sajikan nasi goreng dengan telur dan kerupuk",
          },
        ],
      },
      images: {
        create: {
          imageUrl: "https://picsum.photos/seed/nasi-goreng/800/600", // Nasi Goreng
        },
      },
    },
  });
  console.log(`   ✅ Recipe created: ${recipe1.title}`);

  // Recipe 2: Smoothie Bowl
  const recipe2 = await prisma.recipe.create({
    data: {
      title: "Healthy Smoothie Bowl",
      description:
        "Smoothie bowl sehat dengan buah-buahan segar, granola, dan chia seeds. Perfect untuk sarapan atau snack.",
      category: "BREAKFAST",
      difficulty: "EASY",
      cookingTime: 10,
      servings: 1,
      authorId: user2.id,
      ingredients: {
        create: [
          { name: "Pisang beku 2 buah" },
          { name: "Strawberry beku 1 cup" },
          { name: "Susu almond 1/2 cup" },
          { name: "Granola 2 sdm" },
          { name: "Chia seeds 1 sdt" },
          { name: "Madu 1 sdm" },
        ],
      },
      instructions: {
        create: [
          {
            stepNumber: 1,
            description:
              "Blend pisang, strawberry, dan susu almond hingga smooth",
          },
          {
            stepNumber: 2,
            description: "Tuang ke dalam bowl",
          },
          {
            stepNumber: 3,
            description: "Tambahkan topping: granola, chia seeds, buah segar",
          },
          {
            stepNumber: 4,
            description: "Siram dengan madu, sajikan segera",
          },
        ],
      },
      images: {
        create: {
          imageUrl: "https://picsum.photos/seed/smoothie-bowl/800/600", // Smoothie Bowl
        },
      },
    },
  });
  console.log(`   ✅ Recipe created: ${recipe2.title}`);

  // Recipe 3: Chocolate Cake
  const recipe3 = await prisma.recipe.create({
    data: {
      title: "Moist Chocolate Cake",
      description:
        "Kue coklat yang lembut dan moist dengan frosting coklat yang creamy. Perfect untuk celebration!",
      category: "DESSERT",
      difficulty: "MEDIUM",
      cookingTime: 60,
      servings: 8,
      authorId: user1.id,
      ingredients: {
        create: [
          { name: "Tepung terigu 2 cup" },
          { name: "Gula pasir 1.5 cup" },
          { name: "Coklat bubuk 3/4 cup" },
          { name: "Telur 2 butir" },
          { name: "Mentega 1/2 cup" },
          { name: "Susu 1 cup" },
          { name: "Vanilla extract 1 sdt" },
        ],
      },
      instructions: {
        create: [
          {
            stepNumber: 1,
            description: "Panaskan oven 180°C",
          },
          {
            stepNumber: 2,
            description: "Mix tepung, coklat bubuk, dan gula dalam bowl",
          },
          {
            stepNumber: 3,
            description: "Kocok telur, tambahkan mentega cair dan susu",
          },
          {
            stepNumber: 4,
            description: "Gabungkan bahan basah dan kering, aduk rata",
          },
          {
            stepNumber: 5,
            description: "Tuang ke loyang yang sudah diolesi mentega",
          },
          {
            stepNumber: 6,
            description: "Panggang 45-50 menit hingga matang",
          },
          {
            stepNumber: 7,
            description: "Dinginkan, hias dengan frosting coklat",
          },
        ],
      },
      images: {
        create: {
          imageUrl: "https://picsum.photos/seed/chocolate-cake/800/600", // Chocolate Cake
        },
      },
    },
  });
  console.log(`   ✅ Recipe created: ${recipe3.title}`);

  console.log("");

  // ============================================================================
  // 3. CREATE SAMPLE REVIEWS
  // ============================================================================
  console.log("⭐ Creating sample reviews...");

  // Review untuk Nasi Goreng dari user2
  const review1 = await prisma.review.create({
    data: {
      recipeId: recipe1.id,
      userId: user2.id,
      rating: 5,
      comment: "Enak banget! Bumbu rempahnya pas, keluarga suka semua.",
    },
  });
  console.log(`   ✅ Review created for: ${recipe1.title}`);

  // Review untuk Smoothie Bowl dari user1
  const review2 = await prisma.review.create({
    data: {
      recipeId: recipe2.id,
      userId: user1.id,
      rating: 4,
      comment: "Sehat dan enak! Perfect untuk sarapan yang nutritious.",
    },
  });
  console.log(`   ✅ Review created for: ${recipe2.title}`);

  // Review untuk Chocolate Cake dari user2
  const review3 = await prisma.review.create({
    data: {
      recipeId: recipe3.id,
      userId: user2.id,
      rating: 5,
      comment: "Kue coklatnya moist banget! Jadi favorit keluarga.",
    },
  });
  console.log(`   ✅ Review created for: ${recipe3.title}`);

  console.log("");

  // ============================================================================
  // 4. CREATE SAMPLE FAVORITES
  // ============================================================================
  console.log("❤️  Creating sample favorites...");

  // User1 favorite recipe2 dan recipe3
  await prisma.favorite.create({
    data: {
      userId: user1.id,
      recipeId: recipe2.id,
    },
  });
  console.log(`   ✅ ${user1.username} favorited: ${recipe2.title}`);

  await prisma.favorite.create({
    data: {
      userId: user1.id,
      recipeId: recipe3.id,
    },
  });
  console.log(`   ✅ ${user1.username} favorited: ${recipe3.title}`);

  // User2 favorite recipe1
  await prisma.favorite.create({
    data: {
      userId: user2.id,
      recipeId: recipe1.id,
    },
  });
  console.log(`   ✅ ${user2.username} favorited: ${recipe1.title}`);

  console.log("");

  // ============================================================================
  // 4. CREATE SAMPLE PRODUCTS (BUMBU MAKANAN)
  // ============================================================================
  console.log("🛒 Creating sample products (bumbu makanan)...");

  const products = [
    {
      name: "Premium Black Pepper Powder",
      description:
        "Lada hitam bubuk premium dari petani lokal. Cocok untuk berbagai masakan Indonesia dan internasional. Aroma kuat dan rasa pedas yang pas.",
      price: 35000,
      category: ProductCategory.SPICES,
      stock: 50,
      sku: "SPX-001-BPP",
    },
    {
      name: "Organic Turmeric Powder (Kunyit)",
      description:
        "Kunyit bubuk organik 100% alami tanpa bahan kimia. Kaya antioksidan dan cocok untuk bumbu kuning, jamu, dan masakan tradisional.",
      price: 28000,
      category: ProductCategory.SPICES,
      stock: 45,
      sku: "SPX-002-TUR",
    },
    {
      name: "Red Chili Powder Extra Hot",
      description:
        "Cabai merah bubuk ekstra pedas untuk pecinta makanan pedas. Tingkat kepedasan tinggi, cocok untuk sambal dan masakan rica-rica.",
      price: 32000,
      category: ProductCategory.SPICES,
      stock: 60,
      sku: "SPX-003-RCP",
    },
    {
      name: "Garlic Powder Premium Quality",
      description:
        "Bawang putih bubuk premium kualitas tinggi. Praktis dan tahan lama, cocok untuk bumbu dasar berbagai masakan.",
      price: 25000,
      category: ProductCategory.SEASONINGS,
      stock: 55,
      sku: "SEA-004-GAR",
    },
    {
      name: "Coriander Powder (Ketumbar)",
      description:
        "Ketumbar bubuk halus dengan aroma khas. Essential spice untuk masakan kari, rendang, dan bumbu opor.",
      price: 22000,
      category: ProductCategory.SPICES,
      stock: 40,
      sku: "SPX-005-COR",
    },
    {
      name: "Sweet Soy Sauce Kecap Manis",
      description:
        "Kecap manis asli dengan rasa manis legit dan kental. Cocok untuk nasi goreng, sate, dan berbagai masakan khas Indonesia.",
      price: 18000,
      category: ProductCategory.SAUCES,
      stock: 80,
      sku: "SAU-006-SSS",
    },
    {
      name: "Fish Sauce Premium Brand",
      description:
        "Saus ikan premium dari ikan teri pilihan. Memberikan umami dan gurih pada masakan Thai dan Vietnam.",
      price: 42000,
      category: ProductCategory.SAUCES,
      stock: 35,
      sku: "SAU-007-FSH",
    },
    {
      name: "Coconut Oil Pure & Natural",
      description:
        "Minyak kelapa murni 100% alami hasil cold pressed. Cocok untuk memasak, menggoreng, dan perawatan rambut.",
      price: 65000,
      category: ProductCategory.OILS,
      stock: 30,
      sku: "OIL-008-COC",
    },
    {
      name: "Sesame Oil Toasted",
      description:
        "Minyak wijen sangrai dengan aroma harum khas. Perfect untuk tumisan Asia, salad dressing, dan marinade.",
      price: 55000,
      category: ProductCategory.OILS,
      stock: 25,
      sku: "OIL-009-SES",
    },
    {
      name: "Bay Leaves Dried (Daun Salam)",
      description:
        "Daun salam kering pilihan untuk aroma masakan Indonesia. Cocok untuk rendang, gulai, dan soto.",
      price: 15000,
      category: ProductCategory.HERBS,
      stock: 70,
      sku: "HRB-010-BAY",
    },
    {
      name: "Lemongrass Powder (Sereh)",
      description:
        "Sereh bubuk praktis dengan aroma segar khas. Cocok untuk tom yum, kari, dan berbagai masakan Thailand.",
      price: 20000,
      category: ProductCategory.HERBS,
      stock: 50,
      sku: "HRB-011-LEM",
    },
    {
      name: "Tamarind Paste (Asam Jawa)",
      description:
        "Pasta asam jawa asli tanpa pengawet. Memberikan rasa asam segar untuk sayur asem, rujak, dan sambal.",
      price: 18000,
      category: ProductCategory.PASTE,
      stock: 45,
      sku: "PST-012-TAM",
    },
    {
      name: "Shrimp Paste Terasi Premium",
      description:
        "Terasi udang premium kualitas terbaik. Aroma kuat dan rasa gurih untuk sambal terasi dan pecel.",
      price: 38000,
      category: ProductCategory.PASTE,
      stock: 40,
      sku: "PST-013-SHP",
    },
    {
      name: "All-Purpose Flour Protein Sedang",
      description:
        "Tepung terigu serba guna protein sedang. Cocok untuk kue, gorengan, dan berbagai adonan.",
      price: 12000,
      category: ProductCategory.FLOUR,
      stock: 100,
      sku: "FLR-014-APF",
    },
    {
      name: "Rice Flour Premium Quality",
      description:
        "Tepung beras premium halus dan putih. Perfect untuk kue tradisional, onde-onde, dan klepon.",
      price: 15000,
      category: ProductCategory.FLOUR,
      stock: 85,
      sku: "FLR-015-RCE",
    },
    // Additional products for testing
    {
      name: "Garam Himalaya Pink Salt 500gr",
      description:
        "Garam Himalaya murni kaya mineral. Rasa lebih lembut dari garam biasa. Untuk masakan sehat dan gourmet.",
      price: 45000,
      category: ProductCategory.SEASONINGS,
      stock: 60,
      sku: "SEA-016-HPS",
    },
    {
      name: "Cinnamon Stick Kayu Manis Batang",
      description:
        "Kayu manis batang kualitas premium. Aroma harum untuk kue, minuman hangat, dan kari.",
      price: 38000,
      category: ProductCategory.SPICES,
      stock: 45,
      sku: "SPC-017-CIN",
    },
    {
      name: "Star Anise Bunga Lawang Kering",
      description:
        "Bunga lawang utuh kering. Memberikan aroma manis pada sup, semur, dan masakan Tionghoa.",
      price: 42000,
      category: ProductCategory.SPICES,
      stock: 35,
      sku: "SPC-018-STA",
    },
    {
      name: "Dried Shiitake Mushroom 100gr",
      description:
        "Jamur shiitake kering premium dari Jepang. Aroma kuat untuk sup, tumisan, dan ramen.",
      price: 75000,
      category: ProductCategory.DRIED_GOODS,
      stock: 25,
      sku: "DRY-019-SHI",
    },
    {
      name: "Sichuan Peppercorn Merica Sichuan",
      description:
        "Merica Sichuan asli dengan sensasi mati rasa (numbing). Untuk masakan pedas China dan hotpot.",
      price: 52000,
      category: ProductCategory.SPICES,
      stock: 30,
      sku: "SPC-020-SZC",
    },
    {
      name: "Kaffir Lime Leaves Daun Jeruk",
      description:
        "Daun jeruk purut kering berkualitas. Aroma segar untuk tom yum, rendang, dan kari.",
      price: 28000,
      category: ProductCategory.HERBS,
      stock: 50,
      sku: "HRB-021-KFL",
    },
    {
      name: "Oyster Sauce Premium 500ml",
      description:
        "Saus tiram kental premium. Rasa umami untuk tumisan, nasi goreng, dan cap cay.",
      price: 35000,
      category: ProductCategory.SAUCES,
      stock: 70,
      sku: "SAU-022-OYS",
    },
    {
      name: "Chili Oil With Crispy Garlic",
      description:
        "Minyak cabai dengan bawang putih krispi. Pedas gurih untuk dumpling, mie, dan nasi.",
      price: 48000,
      category: ProductCategory.OILS,
      stock: 40,
      sku: "OIL-023-CHG",
    },
    {
      name: "Gochugaru Korean Chili Flakes",
      description:
        "Bubuk cabai Korea untuk kimchi dan masakan Korea. Pedas sedang dengan sedikit manis.",
      price: 58000,
      category: ProductCategory.SPICES,
      stock: 35,
      sku: "SPC-024-GCG",
    },
    {
      name: "Miso Paste White 400gr",
      description:
        "Miso putih Jepang fermentasi kedelai. Rasa ringan untuk sup miso, marinasi, dan dressing.",
      price: 65000,
      category: ProductCategory.PASTE,
      stock: 30,
      sku: "PST-025-MSW",
    },
    {
      name: "Cardamom Pods Kapulaga Hijau",
      description:
        "Kapulaga hijau utuh premium. Aroma eksotis untuk chai, biryani, dan kue kering.",
      price: 85000,
      category: ProductCategory.SPICES,
      stock: 20,
      sku: "SPC-026-CDM",
    },
    {
      name: "Palm Sugar Gula Merah Kelapa",
      description:
        "Gula merah kelapa organik. Rasa karamel alami untuk kue, minuman, dan masakan tradisional.",
      price: 32000,
      category: ProductCategory.SEASONINGS,
      stock: 80,
      sku: "SEA-027-PLM",
    },
    {
      name: "Dried Chili Whole Cabai Kering",
      description:
        "Cabai merah kering utuh. Pedas sedang untuk sambal, tumisan, dan rendang.",
      price: 45000,
      category: ProductCategory.DRIED_GOODS,
      stock: 55,
      sku: "DRY-028-CHI",
    },
    {
      name: "Vanilla Extract Pure 100ml",
      description:
        "Ekstrak vanili murni dari Madagaskar. Aroma kuat untuk kue, cookies, dan dessert.",
      price: 95000,
      category: ProductCategory.SEASONINGS,
      stock: 25,
      sku: "SEA-029-VNL",
    },
    {
      name: "Teriyaki Sauce Japanese Style",
      description:
        "Saus teriyaki Jepang autentik. Manis gurih untuk marinasi ayam, salmon, dan beef.",
      price: 42000,
      category: ProductCategory.SAUCES,
      stock: 60,
      sku: "SAU-030-TER",
    },
    {
      name: "Tapioca Starch Tepung Tapioka",
      description:
        "Tepung tapioka murni. Untuk cilok, pempek, batagor, dan pengental.",
      price: 18000,
      category: ProductCategory.FLOUR,
      stock: 90,
      sku: "FLR-031-TAP",
    },
    {
      name: "Dried Seaweed Nori Sheets 10pcs",
      description:
        "Rumput laut nori kering untuk sushi. Renyah dan gurih, kaya akan mineral.",
      price: 55000,
      category: ProductCategory.DRIED_GOODS,
      stock: 40,
      sku: "DRY-032-NOR",
    },
    {
      name: "Curry Powder Madras Style",
      description:
        "Bubuk kari Madras campuran rempah kompleks. Pedas sedang untuk kari India dan Malaysia.",
      price: 38000,
      category: ProductCategory.SPICES,
      stock: 50,
      sku: "SPC-033-CRY",
    },
    {
      name: "Peanut Oil Minyak Kacang 1L",
      description:
        "Minyak kacang murni untuk menggoreng dan tumis. Tahan panas tinggi, aroma harum.",
      price: 72000,
      category: ProductCategory.OILS,
      stock: 45,
      sku: "OIL-034-PNT",
    },
    {
      name: "Black Sesame Seeds Wijen Hitam",
      description:
        "Biji wijen hitam premium. Nutty flavor untuk topping, salad, dan adonan roti.",
      price: 35000,
      category: ProductCategory.SEASONINGS,
      stock: 65,
      sku: "SEA-035-BSS",
    },
  ];

  // Product images from Picsum Photos - reliable placeholder service
  const productImages = [
    "https://picsum.photos/seed/pepper/400/400", // Black pepper
    "https://picsum.photos/seed/turmeric/400/400", // Turmeric
    "https://picsum.photos/seed/chili/400/400", // Chili powder
    "https://picsum.photos/seed/garlic/400/400", // Garlic
    "https://picsum.photos/seed/coriander/400/400", // Coriander
    "https://picsum.photos/seed/soy/400/400", // Soy sauce
    "https://picsum.photos/seed/fish/400/400", // Fish sauce
    "https://picsum.photos/seed/coconut/400/400", // Coconut oil
    "https://picsum.photos/seed/sesame/400/400", // Sesame oil
    "https://picsum.photos/seed/bay/400/400", // Bay leaves
    "https://picsum.photos/seed/lemongrass/400/400", // Lemongrass
    "https://picsum.photos/seed/tamarind/400/400", // Tamarind
    "https://picsum.photos/seed/shrimp/400/400", // Shrimp paste
    "https://picsum.photos/seed/flour/400/400", // Flour
    "https://picsum.photos/seed/rice/400/400", // Rice flour
    "https://picsum.photos/seed/salt/400/400", // Himalayan salt
    "https://picsum.photos/seed/cinnamon/400/400", // Cinnamon
    "https://picsum.photos/seed/star/400/400", // Star anise
    "https://picsum.photos/seed/mushroom/400/400", // Mushroom
    "https://picsum.photos/seed/sichuan/400/400", // Sichuan pepper
    "https://picsum.photos/seed/lime/400/400", // Kaffir lime
    "https://picsum.photos/seed/oyster/400/400", // Oyster sauce
    "https://picsum.photos/seed/chili-oil/400/400", // Chili oil
    "https://picsum.photos/seed/gochugaru/400/400", // Gochugaru
    "https://picsum.photos/seed/miso/400/400", // Miso
    "https://picsum.photos/seed/cardamom/400/400", // Cardamom
    "https://picsum.photos/seed/palm/400/400", // Palm sugar
    "https://picsum.photos/seed/dried-chili/400/400", // Dried chili
    "https://picsum.photos/seed/vanilla/400/400", // Vanilla
    "https://picsum.photos/seed/teriyaki/400/400", // Teriyaki
    "https://picsum.photos/seed/tapioca/400/400", // Tapioca
    "https://picsum.photos/seed/nori/400/400", // Nori
    "https://picsum.photos/seed/curry/400/400", // Curry powder
    "https://picsum.photos/seed/peanut/400/400", // Peanut oil
    "https://picsum.photos/seed/blacksesame/400/400", // Black sesame
  ];

  let productCount = 0;
  for (const productData of products) {
    const product = await prisma.product.create({
      data: {
        ...productData,
        sellerId: admin.id, // Admin sebagai seller
        images: {
          create: {
            imageUrl:
              productImages[productCount] ||
              "https://picsum.photos/seed/default/400/400",
            isPrimary: true,
          },
        },
      },
    });
    productCount++;
    console.log(`   ✅ Product created: ${product.name} (${product.category})`);
  }

  console.log("");

  // ============================================================================
  // SEEDING COMPLETE
  // ============================================================================
  console.log("✅ Database seeding completed successfully!");
  console.log("");
  console.log("📊 Summary:");
  console.log(`   - Users: 3`);
  console.log(`   - Recipes: 3`);
  console.log(`   - Reviews: 3`);
  console.log(`   - Favorites: 3`);
  console.log(`   - Products (Bumbu Makanan): ${productCount}`);
  console.log("");
  console.log("🔐 Login credentials:");
  console.log("   Admin/Seller: admin@recipehub.com / password123");
  console.log("   User 1: john@example.com / password123");
  console.log("   User 2: jane@example.com / password123");
  console.log("");
  console.log(
    "💡 Tip: Use Prisma Studio to view data: pnpm exec prisma studio"
  );
}

// Execute seed function
main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
