#set page(
  paper: "a4",
  margin: (x: 2.5cm, y: 2cm),
  numbering: "1",
)

#set text(
  font: "New Computer Modern",
  size: 11pt,
)

#set par(
  justify: true,
  leading: 0.65em,
)

#set heading(numbering: "1.1")

#align(center)[
  #text(size: 18pt, weight: "bold")[
    RecipeHub - Platform Berbagi Resep Masakan
  ]
  
  #v(0.5em)
  
  #text(size: 12pt)[
    Final Project - Framework Programming 2025/2026
  ]
  
  #v(0.3em)
  
  #text(size: 11pt)[
    Moch. Nafkhan Alzamzami, S.T., M.T.\
    Department of Informatics\
    Institut Teknologi Sepuluh Nopember
  ]
  
  #v(1em)
  
  #line(length: 100%, stroke: 0.5pt)
]

#v(1em)

= Deskripsi Project

RecipeHub adalah platform berbagi resep masakan berbasis web yang memungkinkan pengguna untuk membuat, berbagi, dan menemukan resep masakan favorit mereka. Platform ini menyediakan fitur lengkap untuk mengelola resep, memberikan rating dan review, serta menyimpan resep favorit.

Project ini merupakan *Custom Project* yang mengimplementasikan semua requirement core dari final project, termasuk authentication & authorization, file upload, search & filtering, email notifications, dan E2E testing dengan coverage minimal 70%.

= Technology Stack

*Backend:*
- NestJS - Progressive Node.js framework
- Prisma ORM - Type-safe database client
- SQLite - Lightweight relational database
- JWT - Authentication & authorization
- Bcrypt - Password hashing
- Nodemailer - Email notifications
- Multer - File upload handling
- Jest & Supertest - E2E testing

*Frontend:*
- React.js / Next.js - Modern frontend framework
- TypeScript - Type-safe JavaScript
- Tailwind CSS - Utility-first CSS framework
- Axios - HTTP client
- React Hook Form - Form validation

= User Stories & Features

== 1. Authentication & Authorization ✓

*User Registration*
- Registrasi dengan email, nama, dan password
- Password hashing menggunakan bcrypt
- Email verification link
- Validasi input (email format, password strength)

*User Login*
- Login menggunakan JWT (access token & refresh token)
- Token disimpan secara aman di client
- Token expiration & automatic refresh

*Authorization*
- Role-based access control (USER & ADMIN)
- Protected routes/endpoints
- User hanya bisa edit/delete resep milik sendiri

== 2. Recipe Management (CRUD) ✓

*Create Recipe*
- Form membuat resep baru dengan:
  - Title, description
  - Category (Breakfast, Lunch, Dinner, Dessert, Snack, Beverage)
  - Cooking time (menit), servings, difficulty (Easy/Medium/Hard)
  - List ingredients (nama, quantity, unit)
  - Step-by-step instructions
  - Upload multiple images

*Read Recipes*
- List semua resep dengan pagination
- Detail resep lengkap dengan foto, ingredients, dan instructions
- View count tracking

*Update Recipe*
- Edit resep milik sendiri
- Update semua field termasuk ingredients dan instructions

*Delete Recipe*
- Hapus resep milik sendiri
- Cascade delete untuk related data

== 3. File Upload ✓

- Upload multiple images per recipe (maksimal 5 gambar)
- Validasi file type (jpg, jpeg, png, webp)
- Validasi file size (maksimal 5MB per file)
- Store files di local storage
- Path disimpan di database
- Display images di recipe detail page

== 4. Search & Filtering ✓

*Search*
- Search recipes by title
- Search by ingredients

*Filter*
- Filter by category
- Filter by difficulty level
- Filter by cooking time range
- Filter by rating

*Sort & Pagination*
- Sort by: newest, most popular (view count), highest rated
- Pagination dengan limit & offset

== 5. Rating & Reviews ✓

- User dapat memberikan rating (1-5 stars)
- Tulis review/komentar untuk resep
- Satu user hanya bisa review satu kali per resep
- Calculate average rating untuk setiap resep
- Display semua reviews dengan user info
- Email notification ke recipe author saat ada review baru

== 6. Favorite Recipes ✓

- User dapat save/bookmark resep favorit
- Toggle favorite (add/remove)
- View list of all saved recipes
- Display favorite status di recipe card

== 7. Email Notifications ✓

- Welcome email saat registrasi berhasil
- Email verification link
- Notification saat resep mendapat review baru
- (Optional) Weekly newsletter dengan resep populer

== 8. User Profile

- View user profile (public)
- Display list resep yang dibuat user
- User statistics:
  - Total recipes created
  - Total views across all recipes
  - Average rating
- Update profile (nama, avatar)

= Database Schema

Database menggunakan SQLite dengan Prisma ORM. Berikut adalah entities utama:

*User*
- id (UUID), email (unique), password (hashed)
- name, avatar (optional)
- role (USER/ADMIN)
- isVerified (boolean)
- Relasi: has many recipes, reviews, favorites

*Recipe*
- id (UUID), title, description
- category (enum), difficulty (enum)
- cookingTime (int), servings (int)
- viewCount (default 0)
- authorId (foreign key)
- Relasi: belongs to user, has many ingredients, instructions, images, reviews, favorites

*Ingredient*
- id (UUID), recipeId (foreign key)
- name, quantity, unit
- Relasi: belongs to recipe

*Instruction*
- id (UUID), recipeId (foreign key)
- stepNumber (int), description
- Relasi: belongs to recipe

*RecipeImage*
- id (UUID), recipeId (foreign key)
- imageUrl (string)
- Relasi: belongs to recipe

*Review*
- id (UUID), recipeId (foreign key), userId (foreign key)
- rating (1-5), comment (optional)
- Unique constraint: (recipeId, userId)
- Relasi: belongs to recipe and user

*Favorite*
- id (UUID), userId (foreign key), recipeId (foreign key)
- Unique constraint: (userId, recipeId)
- Relasi: belongs to user and recipe

= API Endpoints

== Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/verify-email` - Email verification
- `GET /auth/profile` - Get current user profile

== Recipes
- `POST /recipes` - Create new recipe (protected)
- `GET /recipes` - Get all recipes (with search, filter, pagination)
- `GET /recipes/:id` - Get recipe detail
- `PATCH /recipes/:id` - Update recipe (protected, owner only)
- `DELETE /recipes/:id` - Delete recipe (protected, owner only)
- `GET /recipes/user/:userId` - Get recipes by user

== File Upload
- `POST /upload/recipe-images` - Upload recipe images (protected)

== Reviews
- `POST /recipes/:id/reviews` - Create review (protected)
- `GET /recipes/:id/reviews` - Get all reviews for recipe
- `PATCH /reviews/:id` - Update review (protected, owner only)
- `DELETE /reviews/:id` - Delete review (protected, owner only)

== Favorites
- `POST /favorites` - Add to favorites (protected)
- `DELETE /favorites/:recipeId` - Remove from favorites (protected)
- `GET /favorites` - Get user's favorite recipes (protected)

== Users
- `GET /users/:id` - Get user profile
- `PATCH /users/profile` - Update profile (protected)

= E2E Testing

Testing menggunakan Jest & Supertest dengan coverage minimal 70%.

*Test Coverage:*
- Authentication flow (register, login, protected endpoints)
- Recipe CRUD operations
- File upload (valid & invalid scenarios)
- Search & filtering with various parameters
- Rating & reviews
- Favorites (add, remove, list)
- Authorization (access control)
- Error scenarios (401, 403, 404, 400)

*Test Structure:*
```typescript
describe('Recipe E2E Tests', () => {
  beforeAll() // Setup app, database
  beforeEach() // Clean database, create test data
  afterAll() // Cleanup
  
  it('should create recipe with authentication')
  it('should fail without authentication')
  it('should upload images')
  it('should search and filter recipes')
  // ... more tests
})
```

= Setup & Installation

*Prerequisites:*
- Node.js v18+
- pnpm (recommended)

*Backend Setup:*
```bash
cd backend
pnpm install
cp .env.example .env
# Configure JWT secret (DATABASE_URL already set to file:./dev.db)
pnpm exec prisma migrate dev
pnpm run start:dev
```

*Frontend Setup:*
```bash
cd frontend
pnpm install
cp .env.example .env
# Configure API URL
pnpm run dev
```

*Run Tests:*
```bash
cd backend
pnpm run test:e2e
pnpm run test:cov
```

= Kompleksitas Project

Project ini termasuk kategori *Medium-High Complexity* dengan karakteristik:

✓ Multiple related entities (7 models) dengan complex relationships
✓ File upload dengan multiple images dan validation
✓ Complex queries (search, filter, sort, pagination)
✓ Rating calculation & aggregation
✓ Email notifications untuk berbagai events
✓ Authorization dengan ownership checking
✓ Comprehensive E2E testing (70%+ coverage)

*Expected Bonus Points:* +7 hingga +10 points

= Kesimpulan

RecipeHub adalah platform lengkap yang mengimplementasikan semua core requirements dari final project dengan tambahan fitur-fitur menarik seperti rating system dan favorites. Project ini mendemonstrasikan pemahaman mendalam terhadap framework programming concepts, clean architecture, dan modern development practices.
