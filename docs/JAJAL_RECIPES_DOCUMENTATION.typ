#import "@preview/touying:0.5.3": *
#import themes.university: *

#show: university-theme.with(
  aspect-ratio: "16-9",
  config-info(
    title: [JajalRecipes - Platform Berbagi & Jual Beli Bumbu Masakan],
    subtitle: [Dokumentasi Teknis & Arsitektur Sistem],
    author: [Rayhan Aurelia - 5025221234],
    date: [Desember 2025],
    institution: [Institut Teknologi Sepuluh Nopember],
  ),
)

#set text(font: "IBM Plex Sans", size: 20pt)
#set par(justify: true)

= Pengenalan

== Apa itu JajalRecipes?

*JajalRecipes* adalah platform web modern yang menggabungkan dua fungsi utama:

1. *Social Media untuk Resep Masakan*
   - Berbagi resep masakan dengan komunitas
   - Like, comment, dan save resep favorit
   - Follow chef dan lihat trending recipes
   - Upload foto dan video masakan

2. *E-Commerce Bumbu & Bahan Masakan*
   - Jual beli bumbu dan bahan masakan
   - Shopping cart dan checkout system
   - Order tracking dan history
   - Review produk dan seller rating

#pagebreak()

== Teknologi yang Digunakan

=== Backend Stack
- *NestJS* - Progressive Node.js framework
- *Prisma ORM* - Type-safe database ORM
- *SQLite* - Database untuk development
- *JWT* - Authentication & authorization
- *Bcrypt* - Password hashing
- *Nodemailer* - Email service
- *Multer* - File upload handling

=== Frontend Stack
- *Next.js* - React framework dengan SSR
- *TypeScript* - Type-safe JavaScript
- *Context API* - State management
- *Fetch API* - HTTP client
- *CSS Modules* - Styling

#pagebreak()

= Arsitektur Sistem

== Struktur Aplikasi

```
JajalRecipes/
├── backend/          # NestJS Backend API
│   ├── src/
│   │   ├── auth/     # Authentication module
│   │   ├── recipes/  # Recipe CRUD module
│   │   ├── products/ # Product e-commerce module
│   │   ├── cart/     # Shopping cart module
│   │   ├── orders/   # Order management module
│   │   ├── reviews/  # Review & rating module
│   │   ├── favorites/# Favorite recipes module
│   │   ├── upload/   # File upload module
│   │   └── email/    # Email notification module
│   └── prisma/       # Database schema & migrations
│
└── frontend/         # Next.js Frontend
    ├── pages/        # Page components
    ├── components/   # Reusable components
    ├── lib/          # Utilities & API client
    └── styles/       # Global styles
```

#pagebreak()

== Database Schema

=== Model Utama

1. *User* - Data pengguna aplikasi
   - Authentication: email, username, password
   - Profile: avatar, gender, country, language
   - Role: USER atau ADMIN
   - Relations: recipes, reviews, favorites, cart, orders

2. *Recipe* - Data resep masakan
   - Info: title, description, category, difficulty
   - Stats: cookingTime, servings, viewCount
   - Relations: author, ingredients, instructions, images

3. *Product* - Data produk bumbu/bahan
   - Info: name, description, price, stock
   - Category: SPICES, HERBS, SAUCES, dll
   - Relations: seller, images, cartItems, orderItems

4. *Order* - Data pesanan e-commerce
   - Status: PENDING, PROCESSING, SHIPPED, DELIVERED
   - Payment: totalAmount, shippingAddress
   - Relations: customer, items (OrderItem)

#pagebreak()

=== Relasi Database

```prisma
User (1) ──────── (N) Recipe
User (1) ──────── (N) Product (sebagai seller)
User (1) ──────── (1) Cart
User (1) ──────── (N) Order (sebagai customer)

Recipe (1) ────── (N) Ingredient
Recipe (1) ────── (N) Instruction
Recipe (1) ────── (N) RecipeImage
Recipe (1) ────── (N) Review
Recipe (1) ────── (N) Favorite
Recipe (1) ────── (N) Like

Product (1) ───── (N) ProductImage
Product (1) ───── (N) CartItem
Product (1) ───── (N) OrderItem

Cart (1) ──────── (N) CartItem
Order (1) ─────── (N) OrderItem
```

#pagebreak()

= Fitur-Fitur Utama

== 1. Authentication & Authorization

=== Register Flow
```typescript
// Backend: auth.service.ts
async register(registerDto: RegisterDto) {
  // 1. Validasi input (email, username, password)
  // 2. Check email & username sudah ada atau belum
  // 3. Hash password dengan bcrypt (10 salt rounds)
  // 4. Create user baru di database
  // 5. Generate JWT access & refresh token
  // 6. Kirim welcome email (non-blocking)
  // 7. Return user data + tokens
}
```

*Kode Penting:*
```typescript
// Hash password dengan bcrypt
const hashedPassword = await bcrypt.hash(password, 10);

// Create user
const user = await this.prisma.user.create({
  data: {
    email,
    username,
    password: hashedPassword,
    role: 'USER',
  },
});

// Generate JWT tokens
const tokens = await this.generateTokens(user);

// Send welcome email (non-blocking)
this.emailService.sendWelcomeEmail(user.email, user.username)
  .catch(err => console.error('Email failed:', err));
```

#pagebreak()

=== Login Flow
```typescript
// Backend: auth.service.ts
async login(loginDto: LoginDto) {
  // 1. Find user by username
  // 2. Verify password dengan bcrypt.compare()
  // 3. Generate new JWT tokens
  // 4. Update refreshToken di database
  // 5. Return user data + tokens
}
```

*Kode Penting:*
```typescript
// Find user
const user = await this.prisma.user.findUnique({
  where: { username },
});

// Verify password
const isPasswordValid = await bcrypt.compare(
  password,
  user.password
);

if (!isPasswordValid) {
  throw new UnauthorizedException('Invalid credentials');
}
```

#pagebreak()

=== JWT Authentication Guard

```typescript
// Global JWT Guard di app.module.ts
providers: [
  {
    provide: APP_GUARD,
    useClass: JwtAuthGuard,
  },
]
```

*Penjelasan:*
- Semua routes *protected by default*
- Harus login untuk akses API (kecuali public routes)
- Gunakan `@Public()` decorator untuk routes tanpa auth

```typescript
// Contoh public route
@Public()
@Post('login')
async login(@Body() loginDto: LoginDto) {
  return this.authService.login(loginDto);
}
```

#pagebreak()

=== Role-Based Access Control (RBAC)

```typescript
// Decorator untuk cek role user
@Roles(Role.ADMIN)
@Delete('users/:id')
async deleteUser(@Param('id') id: string) {
  // Only ADMIN can delete users
}
```

*Guards yang digunakan:*
1. *JwtAuthGuard* - Cek apakah user login
2. *RolesGuard* - Cek apakah user punya role yang sesuai

```typescript
// roles.guard.ts
if (!requiredRoles.some((role) => user.role === role)) {
  throw new ForbiddenException('Insufficient permissions');
}
```

#pagebreak()

== 2. Recipe Management

=== Create Recipe Flow

```typescript
// Backend: recipes.service.ts
async create(userId: string, createRecipeDto: CreateRecipeDto) {
  // 1. Validasi input (title, category, difficulty, dll)
  // 2. Create recipe dengan Prisma transaction
  // 3. Create ingredients (array of strings)
  // 4. Create instructions (array dengan stepNumber)
  // 5. Return recipe lengkap dengan relations
}
```

*Kode Penting:*
```typescript
const recipe = await this.prisma.recipe.create({
  data: {
    title,
    description,
    category,
    difficulty,
    cookingTime,
    servings,
    authorId: userId,
    ingredients: {
      create: ingredients.map((name) => ({ name })),
    },
    instructions: {
      create: instructions.map((desc, idx) => ({
        stepNumber: idx + 1,
        description: desc,
      })),
    },
  },
  include: {
    author: { select: { id: true, username: true } },
    ingredients: true,
    instructions: { orderBy: { stepNumber: 'asc' } },
    images: true,
  },
});
```

#pagebreak()

=== Upload Recipe Images

```typescript
// Backend: upload.controller.ts
@UseInterceptors(FilesInterceptor('images', 5))
async uploadRecipeImages(
  @Param('id') recipeId: string,
  @UploadedFiles() files: Express.Multer.File[]
) {
  // 1. Validasi max 5 images
  // 2. Validasi image type (jpeg, png, webp)
  // 3. Validasi file size (max 5MB)
  // 4. Save files ke uploads/recipes/
  // 5. Create RecipeImage records di database
  // 6. Return image URLs
}
```

*Multer Configuration:*
```typescript
// multer.config.ts
storage: diskStorage({
  destination: './uploads/recipes',
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  },
}),
fileFilter: (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new BadRequestException('Invalid file type'), false);
  }
  cb(null, true);
},
```

#pagebreak()

=== Get Recipes with Pagination

```typescript
// Backend: recipes.service.ts
async findAll(query: GetRecipesDto) {
  const { page = 1, limit = 10, category, difficulty, search } = query;
  
  // Build where clause
  const where = {
    ...(category && { category }),
    ...(difficulty && { difficulty }),
    ...(search && {
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
      ],
    }),
  };
  
  // Get recipes dengan pagination
  const recipes = await this.prisma.recipe.findMany({
    where,
    skip: (page - 1) * limit,
    take: limit,
    include: {
      author: { select: { id: true, username: true } },
      images: true,
      _count: { select: { likes: true, reviews: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  const total = await this.prisma.recipe.count({ where });
  
  return {
    data: recipes,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
```

#pagebreak()

=== View Count Increment

```typescript
// Backend: recipes.service.ts
async findOne(id: string) {
  // Increment view count setiap kali recipe dibuka
  await this.prisma.recipe.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });
  
  // Get full recipe data
  return this.prisma.recipe.findUnique({
    where: { id },
    include: {
      author: true,
      ingredients: true,
      instructions: { orderBy: { stepNumber: 'asc' } },
      images: true,
      reviews: { include: { user: true } },
      _count: { select: { likes: true, favorites: true } },
    },
  });
}
```

#pagebreak()

== 3. Social Features

=== Like Recipe

```typescript
// Backend: recipes.controller.ts
@Post(':id/like')
async likeRecipe(@Param('id') id: string, @CurrentUser() user: User) {
  // Toggle like: jika sudah like, unlike; jika belum, like
  const existingLike = await this.prisma.like.findUnique({
    where: {
      userId_recipeId: { userId: user.id, recipeId: id },
    },
  });
  
  if (existingLike) {
    // Unlike
    await this.prisma.like.delete({
      where: { id: existingLike.id },
    });
    return { liked: false };
  } else {
    // Like
    await this.prisma.like.create({
      data: { userId: user.id, recipeId: id },
    });
    return { liked: true };
  }
}
```

*Frontend Optimistic Update:*
```typescript
// Langsung update UI sebelum API response
setIsLiked(!isLiked);
setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);

// Call API
const result = await toggleLike(recipeId);

// Sync dengan backend jika berbeda
if (result.liked !== !isLiked) {
  setIsLiked(result.liked);
}
```

#pagebreak()

=== Add to Favorites

```typescript
// Backend: favorites.service.ts
async addFavorite(userId: string, recipeId: string) {
  // Check recipe exists
  const recipe = await this.prisma.recipe.findUnique({
    where: { id: recipeId },
  });
  
  if (!recipe) {
    throw new NotFoundException('Recipe not found');
  }
  
  // Check already favorited
  const existing = await this.prisma.favorite.findUnique({
    where: {
      userId_recipeId: { userId, recipeId },
    },
  });
  
  if (existing) {
    throw new ConflictException('Already in favorites');
  }
  
  // Add to favorites
  return this.prisma.favorite.create({
    data: { userId, recipeId },
    include: { recipe: true },
  });
}
```

#pagebreak()

=== Review & Rating

```typescript
// Backend: reviews.service.ts
async create(userId: string, createReviewDto: CreateReviewDto) {
  const { recipeId, rating, comment } = createReviewDto;
  
  // Validasi rating 1-5
  if (rating < 1 || rating > 5) {
    throw new BadRequestException('Rating must be between 1-5');
  }
  
  // Check user belum review recipe ini
  const existing = await this.prisma.review.findUnique({
    where: {
      userId_recipeId: { userId, recipeId },
    },
  });
  
  if (existing) {
    throw new ConflictException('Already reviewed this recipe');
  }
  
  // Create review
  return this.prisma.review.create({
    data: { userId, recipeId, rating, comment },
    include: {
      user: { select: { id: true, username: true, avatar: true } },
    },
  });
}
```

#pagebreak()

== 4. E-Commerce Features

=== Product Management

```typescript
// Backend: products.service.ts
async create(userId: string, createProductDto: CreateProductDto) {
  const { name, description, price, stock, category } = createProductDto;
  
  return this.prisma.product.create({
    data: {
      name,
      description,
      price,
      stock,
      category,
      sellerId: userId,
    },
    include: {
      seller: { select: { id: true, username: true } },
      images: true,
    },
  });
}
```

*Product Categories:*
- SPICES (Rempah-rempah)
- HERBS (Herbal)
- SAUCES (Saus dan kecap)
- OILS (Minyak dan lemak)
- SEASONINGS (Bumbu penyedap)
- FLOUR (Tepung-tepungan)
- DRIED_GOODS (Bahan kering)
- PASTE (Pasta bumbu)

#pagebreak()

=== Shopping Cart

```typescript
// Backend: cart.service.ts
async addItem(userId: string, addToCartDto: AddToCartDto) {
  const { productId, quantity } = addToCartDto;
  
  // Check product availability
  const product = await this.prisma.product.findUnique({
    where: { id: productId },
  });
  
  if (!product) {
    throw new NotFoundException('Product not found');
  }
  
  if (product.stock < quantity) {
    throw new BadRequestException('Insufficient stock');
  }
  
  // Get or create cart
  let cart = await this.prisma.cart.findUnique({
    where: { userId },
  });
  
  if (!cart) {
    cart = await this.prisma.cart.create({
      data: { userId },
    });
  }
  
  // Add or update cart item
  const existingItem = await this.prisma.cartItem.findUnique({
    where: {
      cartId_productId: { cartId: cart.id, productId },
    },
  });
  
  if (existingItem) {
    // Update quantity
    return this.prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    // Create new item
    return this.prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity },
    });
  }
}
```

#pagebreak()

=== Checkout & Order Creation

```typescript
// Backend: orders.service.ts
async create(userId: string, createOrderDto: CreateOrderDto) {
  const { items, shippingAddress } = createOrderDto;
  
  // Validate products & calculate total
  let totalAmount = 0;
  const orderItems = [];
  
  for (const item of items) {
    const product = await this.prisma.product.findUnique({
      where: { id: item.productId },
    });
    
    if (!product) {
      throw new NotFoundException(`Product ${item.productId} not found`);
    }
    
    if (product.stock < item.quantity) {
      throw new BadRequestException(
        `Insufficient stock for ${product.name}`
      );
    }
    
    const itemTotal = product.price * item.quantity;
    totalAmount += itemTotal;
    
    orderItems.push({
      productId: product.id,
      quantity: item.quantity,
      price: product.price,
      sellerId: product.sellerId,
    });
  }
  
  // Create order dengan transaction
  return this.prisma.$transaction(async (tx) => {
    // Create order
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: 'PENDING',
        shippingAddress: {
          create: shippingAddress,
        },
        items: {
          create: orderItems,
        },
      },
      include: {
        items: { include: { product: true } },
        shippingAddress: true,
      },
    });
    
    // Update product stock
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
    
    // Clear cart
    await tx.cartItem.deleteMany({
      where: { cart: { userId } },
    });
    
    return order;
  });
}
```

#pagebreak()

=== Order Status Update

```typescript
// Backend: orders.service.ts
async updateStatus(orderId: string, status: OrderStatus) {
  const order = await this.prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      user: true,
      items: { include: { product: true } },
    },
  });
  
  // Send email notification jika status DELIVERED
  if (status === 'DELIVERED') {
    await this.emailService.sendOrderDeliveredEmail(
      order.user.email,
      order.id,
      order.totalAmount
    );
  }
  
  return order;
}
```

*Order Status Flow:*
```
PENDING → PROCESSING → SHIPPED → DELIVERED
                          ↓
                      CANCELLED (bisa dari status manapun)
```

#pagebreak()

== 5. Email Notifications

=== Email Service Configuration

```typescript
// Backend: email.service.ts
@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  
  constructor(private configService: ConfigService) {
    const isTestEnv = this.configService.get('NODE_ENV') === 'test';
    
    if (!isTestEnv) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.get('MAIL_HOST'),
        port: this.configService.get('MAIL_PORT'),
        secure: false,
        auth: {
          user: this.configService.get('MAIL_USER'),
          pass: this.configService.get('MAIL_PASSWORD'),
        },
      });
    }
  }
}
```

*Environment Variables:*
```env
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=RecipeHub <noreply@recipehub.com>
```

#pagebreak()

=== Welcome Email Template

```typescript
async sendWelcomeEmail(email: string, username: string) {
  const isTestEnv = this.configService.get('NODE_ENV') === 'test';
  
  if (isTestEnv) {
    this.logger.log(`[TEST MODE] Skipped welcome email to ${email}`);
    return;
  }
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <body style="font-family: Arial; background: #141414;">
        <div style="max-width: 600px; margin: 0 auto; background: #000;">
          <div style="background: #E50914; padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0;">Welcome to JajalRecipes!</h1>
          </div>
          <div style="padding: 40px; color: white;">
            <p>Hi ${username},</p>
            <p>Thank you for joining JajalRecipes!</p>
            <p>Start exploring thousands of recipes or create your own.</p>
            <a href="${this.configService.get('FRONTEND_URL')}/dashboard"
               style="display: inline-block; background: #E50914; 
                      color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 4px;">
              Go to Dashboard
            </a>
          </div>
        </div>
      </body>
    </html>
  `;
  
  await this.transporter.sendMail({
    from: this.configService.get('MAIL_FROM'),
    to: email,
    subject: 'Welcome to JajalRecipes!',
    html: htmlContent,
  });
}
```

#pagebreak()

== 6. File Upload System

=== Upload Configuration

```typescript
// Backend: multer.config.ts
export const multerConfig: MulterModuleOptions = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = './uploads/recipes';
      if (!existsSync(uploadDir)) {
        mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${uuidv4()}-${file.originalname}`;
      cb(null, uniqueName);
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];
    
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new BadRequestException('Only image files allowed'),
        false
      );
    }
    
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
};
```

#pagebreak()

=== Multiple File Upload

```typescript
// Backend: upload.controller.ts
@Post('recipes/:id/images')
@UseInterceptors(FilesInterceptor('images', 5))
async uploadRecipeImages(
  @Param('id') recipeId: string,
  @UploadedFiles() files: Express.Multer.File[],
  @CurrentUser() user: User,
) {
  // Validate recipe ownership
  const recipe = await this.prisma.recipe.findUnique({
    where: { id: recipeId },
    include: { images: true },
  });
  
  if (!recipe) {
    throw new NotFoundException('Recipe not found');
  }
  
  if (recipe.authorId !== user.id) {
    throw new ForbiddenException('Not your recipe');
  }
  
  // Check max 5 images
  const currentImageCount = recipe.images.length;
  const newImageCount = files.length;
  
  if (currentImageCount + newImageCount > 5) {
    throw new BadRequestException('Max 5 images per recipe');
  }
  
  // Create image records
  const imageRecords = await Promise.all(
    files.map((file) =>
      this.prisma.recipeImage.create({
        data: {
          recipeId,
          imageUrl: `/uploads/recipes/${file.filename}`,
        },
      })
    )
  );
  
  return imageRecords;
}
```

#pagebreak()

= Frontend Architecture

== Page Structure

=== 1. Authentication Pages

*Login Page (`/login`)*
```typescript
// Features:
- Username/password form
- JWT token storage di localStorage
- Redirect ke /dashboard setelah login
- Background image dengan glassmorphism effect
- Form validation dengan error messages
```

*Register Page (`/register`)*
```typescript
// Features:
- Email, username, password form
- Password strength indicator (Weak/Medium/Strong)
- Password confirmation validation
- Real-time validation feedback
- Welcome email sent after registration
```

#pagebreak()

=== 2. Main Dashboard

*Dashboard Page (`/dashboard`)*
```typescript
// Layout:
- Sidebar navigation (fixed left)
- Main content area (center)
- Trending recipes (fixed right)

// Features:
- Infinite scroll recipe feed
- Quick stats cards (total recipes, likes, views, favorites)
- Recipe cards dengan image, title, stats
- Like button (heart icon) dengan optimistic update
- Save/bookmark button untuk favorites
- Comment count display
- Options menu (edit/delete untuk owner)
- Click card → navigate to recipe detail

// State Management:
const [recipes, setRecipes] = useState([]);
const [page, setPage] = useState(1);
const [loading, setLoading] = useState(false);
const [hasMore, setHasMore] = useState(true);

// Infinite Scroll:
useEffect(() => {
  const handleScroll = () => {
    if (window.innerHeight + window.scrollY >= 
        document.body.offsetHeight - 500) {
      if (!loading && hasMore) {
        loadMoreRecipes();
      }
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, [loading, hasMore]);
```

#pagebreak()

=== 3. Recipe Pages

*Recipe Detail Page (`/recipes/[id]`)*
```typescript
// Features:
- Full recipe information
- Image carousel (jika > 1 gambar)
- Author info dengan avatar
- Like & favorite buttons
- Share button
- Ingredients list dengan checkboxes
- Step-by-step instructions
- Reviews & ratings section
- Add review form (jika belum review)
- Similar recipes recommendation

// Data Fetching:
useEffect(() => {
  const fetchRecipe = async () => {
    const data = await api.get(`/recipes/${id}`);
    setRecipe(data);
    
    // Increment view count (automatic di backend)
  };
  
  fetchRecipe();
}, [id]);
```

#pagebreak()

*Create Recipe Page (`/recipes/new`)*
```typescript
// Form Fields:
- Title (text input)
- Description (textarea)
- Category (select dropdown)
- Difficulty (select dropdown)
- Cooking Time (number input, dalam menit)
- Servings (number input, jumlah porsi)
- Ingredients (dynamic array input)
- Instructions (dynamic array input dengan step number)
- Images (multiple file upload, max 5)

// Submit Flow:
1. Create recipe (POST /recipes)
2. Upload images (POST /upload/recipes/:id/images)
3. Redirect ke recipe detail page

// Dynamic Fields:
const [ingredients, setIngredients] = useState(['']);
const [instructions, setInstructions] = useState(['']);

const addIngredient = () => {
  setIngredients([...ingredients, '']);
};

const removeIngredient = (index) => {
  setIngredients(ingredients.filter((_, i) => i !== index));
};
```

#pagebreak()

=== 4. E-Commerce Pages

*Products Page (`/products`)*
```typescript
// Features:
- Product grid dengan cards
- Category filter (SPICES, HERBS, SAUCES, dll)
- Search by name
- Sort by price/popularity
- Add to cart button
- Product rating display
- Pagination

// Product Card:
<div onClick={() => router.push(`/products/${product.id}`)}>
  <img src={product.images[0]?.imageUrl} />
  <h3>{product.name}</h3>
  <p>{formatPrice(product.price)}</p>
  <p>Stock: {product.stock}</p>
  <button onClick={handleAddToCart}>Add to Cart</button>
</div>
```

*Shopping Cart Page (`/cart`)*
```typescript
// Features:
- List semua cart items
- Quantity adjustment (+/- buttons)
- Remove item button
- Subtotal per item
- Total amount calculation
- Checkout button → redirect ke checkout page

// Cart Item:
<div>
  <img src={item.product.images[0]?.imageUrl} />
  <div>
    <h4>{item.product.name}</h4>
    <p>{formatPrice(item.product.price)} x {item.quantity}</p>
  </div>
  <div>
    <button onClick={() => updateQuantity(item.id, -1)}>-</button>
    <span>{item.quantity}</span>
    <button onClick={() => updateQuantity(item.id, 1)}>+</button>
  </div>
  <p>Subtotal: {formatPrice(item.product.price * item.quantity)}</p>
  <button onClick={() => removeItem(item.id)}>Remove</button>
</div>
```

#pagebreak()

*Checkout Page (`/checkout`)*
```typescript
// Form Fields:
- Shipping Address:
  * Street
  * City
  * State
  * Postal Code
  * Country
  * Phone Number

// Order Summary:
- List items dari cart
- Subtotal
- Shipping cost
- Total amount

// Submit Flow:
const handleCheckout = async () => {
  const orderData = {
    items: cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
    shippingAddress: {
      street, city, state, postalCode, country, phoneNumber,
    },
  };
  
  const order = await api.post('/orders', orderData);
  
  // Clear cart (automatic di backend)
  router.push(`/orders/${order.id}`);
};
```

#pagebreak()

*Orders Page (`/orders`)*
```typescript
// Features:
- List semua orders user
- Order status badge (PENDING, PROCESSING, SHIPPED, DELIVERED)
- Order date & total amount
- Click order → detail page

// Order Card:
<div onClick={() => router.push(`/orders/${order.id}`)}>
  <div>
    <span>Order #{order.id.slice(0, 8)}</span>
    <span className={`status-${order.status}`}>
      {order.status}
    </span>
  </div>
  <p>Date: {formatDate(order.createdAt)}</p>
  <p>Total: {formatPrice(order.totalAmount)}</p>
  <p>Items: {order.items.length}</p>
</div>
```

#pagebreak()

== State Management

=== Auth Context

```typescript
// lib/AuthContext.tsx
interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Check token di localStorage
    const token = localStorage.getItem('accessToken');
    
    if (token) {
      // Verify token & fetch user data
      api.get('/auth/profile')
        .then(data => setUser(data))
        .catch(() => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);
  
  const login = async (username: string, password: string) => {
    const data = await api.post('/auth/login', { username, password });
    
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    
    setUser(data.user);
  };
  
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    router.push('/login');
  };
  
  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

#pagebreak()

=== API Client

```typescript
// lib/api.ts
const API_BASE_URL = 'http://localhost:3000';

class ApiClient {
  private async request(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<any> {
    const token = localStorage.getItem('accessToken');
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle 401 Unauthorized
    if (response.status === 401) {
      // Try refresh token
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        const refreshResponse = await fetch(
          `${API_BASE_URL}/auth/refresh`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          }
        );
        
        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          localStorage.setItem('accessToken', data.accessToken);
          
          // Retry original request
          return this.request(endpoint, options);
        }
      }
      
      // Refresh failed, logout
      localStorage.clear();
      window.location.href = '/login';
      throw new Error('Session expired');
    }
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Request failed');
    }
    
    return response.json();
  }
  
  get(endpoint: string) {
    return this.request(endpoint);
  }
  
  post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  
  put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  
  delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export default new ApiClient();
```

#pagebreak()

= Testing Strategy

== E2E Testing dengan Jest + SuperTest

=== Test Suite Structure

```typescript
// test/comprehensive.e2e-spec.ts
describe('JajalRecipes E2E Tests', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: string;
  
  beforeAll(async () => {
    // Setup test app
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    
    app = moduleFixture.createNestApplication();
    await app.init();
    
    // Clean database
    await cleanDatabase();
  });
  
  afterAll(async () => {
    await app.close();
  });
  
  describe('Authentication', () => {
    it('should register new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'Test123!@#',
        })
        .expect(201);
      
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe('test@example.com');
    });
    
    it('should login with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'testuser',
          password: 'Test123!@#',
        })
        .expect(200);
      
      accessToken = response.body.accessToken;
      userId = response.body.user.id;
    });
  });
  
  describe('Recipes', () => {
    let recipeId: string;
    
    it('should create new recipe', async () => {
      const response = await request(app.getHttpServer())
        .post('/recipes')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Test Recipe',
          description: 'Test description',
          category: 'BREAKFAST',
          difficulty: 'EASY',
          cookingTime: 30,
          servings: 4,
          ingredients: ['Ingredient 1', 'Ingredient 2'],
          instructions: ['Step 1', 'Step 2'],
        })
        .expect(201);
      
      recipeId = response.body.id;
      expect(response.body.title).toBe('Test Recipe');
    });
    
    it('should get all recipes', async () => {
      const response = await request(app.getHttpServer())
        .get('/recipes?page=1&limit=10')
        .expect(200);
      
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.meta).toHaveProperty('total');
    });
    
    it('should like a recipe', async () => {
      await request(app.getHttpServer())
        .post(`/recipes/${recipeId}/like`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(201);
    });
  });
  
  describe('E-Commerce', () => {
    let productId: string;
    let orderId: string;
    
    it('should create new product', async () => {
      const response = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Product',
          description: 'Test description',
          price: 10000,
          stock: 100,
          category: 'SPICES',
        })
        .expect(201);
      
      productId = response.body.id;
    });
    
    it('should add product to cart', async () => {
      await request(app.getHttpServer())
        .post('/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          productId,
          quantity: 2,
        })
        .expect(201);
    });
    
    it('should create order', async () => {
      const response = await request(app.getHttpServer())
        .post('/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          items: [{ productId, quantity: 2 }],
          shippingAddress: {
            street: 'Test Street',
            city: 'Test City',
            state: 'Test State',
            postalCode: '12345',
            country: 'Test Country',
            phoneNumber: '1234567890',
          },
        })
        .expect(201);
      
      orderId = response.body.id;
      expect(response.body.status).toBe('PENDING');
    });
  });
});
```

#pagebreak()

=== Test Environment Configuration

```typescript
// test/setup-test-env.ts
// Set NODE_ENV ke test sebelum tests run
process.env.NODE_ENV = 'test';
```

```json
// test/jest-e2e.json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  },
  "setupFiles": ["<rootDir>/test/setup-test-env.ts"]
}
```

*Kenapa perlu test environment?*
- Skip email sending di test (hindari Gmail rate limiting)
- Gunakan separate database untuk testing
- Faster test execution
- No external service dependencies

#pagebreak()

= Security Best Practices

== 1. Password Security

```typescript
// Hash password dengan bcrypt
const hashedPassword = await bcrypt.hash(password, 10);

// Verify password
const isValid = await bcrypt.compare(password, user.password);
```

*Benefits:*
- Salt rounds: 10 (balance between security & performance)
- One-way hashing (tidak bisa di-decrypt)
- Rainbow table resistant

#pagebreak()

== 2. JWT Security

```typescript
// Generate JWT dengan expiry
const accessToken = this.jwtService.sign(
  { sub: user.id, username: user.username, role: user.role },
  { expiresIn: '1h' }
);

const refreshToken = this.jwtService.sign(
  { sub: user.id },
  { expiresIn: '7d', secret: JWT_REFRESH_SECRET }
);
```

*Security Measures:*
- Short-lived access token (1 hour)
- Separate refresh token (7 days)
- Different secrets untuk access & refresh
- Store refresh token di database
- Invalidate token on logout

#pagebreak()

== 3. Input Validation

```typescript
// DTO dengan class-validator
export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_-]+$/)
  username: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  password: string;
}
```

*Validation Rules:*
- Email format validation
- Username: 3-20 chars, alphanumeric + underscore/hyphen
- Password: min 8 chars, must contain lowercase, uppercase, number

#pagebreak()

== 4. Authorization Guards

```typescript
// JWT Auth Guard (global)
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.get<boolean>(
      'isPublic',
      context.getHandler()
    );
    
    if (isPublic) {
      return true;
    }
    
    return super.canActivate(context);
  }
}

// Roles Guard
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<Role[]>(
      'roles',
      context.getHandler()
    );
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    
    return requiredRoles.some((role) => user.role === role);
  }
}
```

#pagebreak()

== 5. CORS Configuration

```typescript
// main.ts
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

*Security:*
- Only allow requests from frontend URL
- Enable credentials untuk cookies/auth headers
- Restrict HTTP methods
- Whitelist headers

#pagebreak()

== 6. Rate Limiting

```typescript
// Prevent brute force attacks
import { ThrottlerModule } from '@nestjs/throttler';

ThrottlerModule.forRoot({
  ttl: 60, // Time window (seconds)
  limit: 100, // Max requests per TTL
})
```

*Protection:*
- Max 100 requests per minute per IP
- Automatic 429 Too Many Requests response
- Prevents brute force & DDoS

#pagebreak()

== 7. File Upload Security

```typescript
// Validate file type & size
fileFilter: (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new BadRequestException('Invalid file type'), false);
  }
  
  cb(null, true);
},
limits: {
  fileSize: 5 * 1024 * 1024, // 5MB
  files: 5, // Max 5 files per request
}
```

*Security Measures:*
- Whitelist MIME types
- Limit file size
- Limit number of files
- Generate unique filenames (UUID)
- Store files outside public directory

#pagebreak()

= Deployment Guide

== Environment Variables

```env
# Production .env file

NODE_ENV=production

# Database
DATABASE_URL="postgresql://user:password@host:5432/recipehub?schema=public"

# API
PORT=3000
API_BASE_URL="https://api.jajal-recipes.com"
FRONTEND_URL="https://jajal-recipes.com"

# JWT
JWT_SECRET="<generate-with-crypto-randomBytes>"
JWT_REFRESH_SECRET="<different-from-jwt-secret>"
JWT_EXPIRES_IN="1h"
JWT_REFRESH_EXPIRES_IN="7d"

# Email
MAIL_HOST="smtp.sendgrid.net"
MAIL_PORT=587
MAIL_USER="apikey"
MAIL_PASSWORD="<sendgrid-api-key>"
MAIL_FROM="JajalRecipes <noreply@jajal-recipes.com>"

# Upload
UPLOAD_BASE_URL="https://cdn.jajal-recipes.com/uploads"
MAX_FILE_SIZE=5242880
```

#pagebreak()

== Database Migration

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed initial data (optional)
npx prisma db seed
```

*Production Database:*
- Migrate dari SQLite ke PostgreSQL
- Setup database backups
- Use connection pooling (PgBouncer)
- Enable query logging untuk debugging

#pagebreak()

== Backend Deployment

```bash
# Build backend
cd backend
pnpm install --production
pnpm build

# Start with PM2
pm2 start dist/main.js --name recipehub-api

# Environment
export NODE_ENV=production
```

*Deployment Options:*
1. *DigitalOcean App Platform*
2. *Heroku*
3. *AWS Elastic Beanstalk*
4. *Railway*
5. *VPS (Ubuntu + Nginx + PM2)*

#pagebreak()

== Frontend Deployment

```bash
# Build frontend
cd frontend
pnpm install
pnpm build

# Start with PM2
pm2 start npm --name recipehub-web -- start

# Or export static (untuk Vercel/Netlify)
pnpm export
```

*Deployment Options:*
1. *Vercel* (recommended untuk Next.js)
2. *Netlify*
3. *Cloudflare Pages*
4. *AWS S3 + CloudFront*

#pagebreak()

== Nginx Configuration

```nginx
# /etc/nginx/sites-available/recipehub

# Backend API
server {
  listen 80;
  server_name api.jajal-recipes.com;
  
  location / {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
  
  # Static files (uploads)
  location /uploads {
    alias /var/www/recipehub/backend/uploads;
    expires 30d;
    add_header Cache-Control "public, immutable";
  }
}

# Frontend
server {
  listen 80;
  server_name jajal-recipes.com www.jajal-recipes.com;
  
  location / {
    proxy_pass http://localhost:3001;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

#pagebreak()

== SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate SSL certificate
sudo certbot --nginx -d jajal-recipes.com -d www.jajal-recipes.com
sudo certbot --nginx -d api.jajal-recipes.com

# Auto-renewal
sudo certbot renew --dry-run
```

#pagebreak()

= Kesimpulan

== Ringkasan Fitur

*Social Media Features:*
- ✅ Register & Login dengan JWT
- ✅ Create, Read, Update, Delete recipes
- ✅ Upload multiple images per recipe
- ✅ Like & Unlike recipes
- ✅ Add to favorites
- ✅ Review & rating system
- ✅ View count tracking
- ✅ Trending recipes

*E-Commerce Features:*
- ✅ Product management (CRUD)
- ✅ Shopping cart
- ✅ Checkout & order creation
- ✅ Order tracking & history
- ✅ Order status update
- ✅ Stock management

*Additional Features:*
- ✅ Email notifications (welcome, order delivered)
- ✅ Profile management
- ✅ Search & filter
- ✅ Pagination & infinite scroll
- ✅ Responsive design
- ✅ Role-based access control (USER, ADMIN)

#pagebreak()

== Tech Stack Summary

*Backend:*
- NestJS - Modern Node.js framework
- Prisma - Type-safe ORM
- JWT - Stateless authentication
- Bcrypt - Password hashing
- Nodemailer - Email service
- Multer - File upload

*Frontend:*
- Next.js - React framework
- TypeScript - Type safety
- Context API - State management
- CSS - Modern styling

*Database:*
- SQLite (development)
- PostgreSQL (production)

*Testing:*
- Jest - Unit & E2E testing
- SuperTest - API testing

#pagebreak()

== Keunggulan Sistem

1. *Security First*
   - Password hashing dengan bcrypt
   - JWT authentication dengan refresh token
   - Global authentication guard
   - Role-based access control
   - Input validation dengan class-validator
   - CORS & rate limiting

2. *Scalable Architecture*
   - Modular NestJS structure
   - Type-safe dengan TypeScript
   - RESTful API design
   - Database migration dengan Prisma
   - Horizontal scaling ready

3. *Developer Experience*
   - Comprehensive documentation
   - Type safety di frontend & backend
   - E2E testing dengan 58 test cases
   - Error handling & validation
   - Email notifications

4. *User Experience*
   - Modern UI dengan Netflix-style design
   - Responsive untuk mobile & desktop
   - Infinite scroll untuk better performance
   - Optimistic updates untuk instant feedback
   - Real-time like & favorite

#pagebreak()

= Terima Kasih

#align(center)[
  #text(size: 30pt)[
    *JajalRecipes*
  ]
  
  #v(1em)
  
  #text(size: 20pt)[
    Platform Berbagi & Jual Beli Bumbu Masakan
  ]
  
  #v(2em)
  
  #text(size: 18pt)[
    *Rayhan Aurelia*\
    5025221234\
    Institut Teknologi Sepuluh Nopember
  ]
  
  #v(2em)
  
  #text(size: 16pt)[
    Desember 2025
  ]
]
