// ============================================================================
// COMPREHENSIVE E2E TESTS
// ============================================================================
// End-to-End testing untuk entire application flow
// Testing semua module: Auth, Products, Cart, Orders
// ============================================================================

import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import * as request from "supertest";
import { AppModule } from "./../src/app.module";
import { PrismaService } from "./../src/prisma.service";

/**
 * E2E TEST SUITE
 *
 * Covers:
 * ✅ Authentication (Register, Login, Refresh)
 * ✅ Products (CRUD, Search, Filter, Pagination)
 * ✅ Cart (Add, Update, Remove, Clear)
 * ✅ Orders (Create, Get, Update Status, Cancel)
 * ✅ Authorization (Role-based access)
 * ✅ Error handling (404, 401, 403, 400)
 *
 * Test Database:
 * - Uses same SQLite database
 * - Cleans data before each test
 * - Isolated test data
 */
describe("JajalRecipes E-Commerce API (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  // Test user data
  let adminToken: string;
  let adminUserId: string;
  let customerToken: string;
  let customerUserId: string;
  let testProduct: any;
  let testOrder: any;

  /**
   * SETUP
   * Runs once before all tests
   */
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply same config as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      })
    );

    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
  });

  /**
   * CLEANUP
   * Clean database before each test to ensure isolation
   */
  beforeEach(async () => {
    // Delete in correct order (respecting foreign keys)
    await prisma.orderItem.deleteMany();
    await prisma.shippingAddress.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.review.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.like.deleteMany();
    await prisma.recipe.deleteMany();
    await prisma.user.deleteMany();
  });

  /**
   * TEARDOWN
   * Clean up after all tests
   */
  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  // ============================================================================
  // AUTHENTICATION TESTS
  // ============================================================================

  describe("Auth Module", () => {
    /**
     * TEST: User Registration
     *
     * Should:
     * - Accept valid registration data
     * - Return access token & user data
     * - Hash password (not return plain password)
     * - Default role should be USER
     */
    describe("POST /auth/register", () => {
      it("should register new customer successfully", async () => {
        const registerDto = {
          email: "customer@test.com",
          username: "testcustomer",
          password: "password123",
        };

        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send(registerDto)
          .expect(201);

        // Assert response structure
        expect(response.body).toHaveProperty("accessToken");
        expect(response.body).toHaveProperty("refreshToken");
        expect(response.body).toHaveProperty("user");

        // Assert user data
        expect(response.body.user).toHaveProperty("id");
        expect(response.body.user.email).toBe(registerDto.email);
        expect(response.body.user.username).toBe(registerDto.username);
        expect(response.body.user.role).toBe("USER");

        // Password should NOT be in response
        expect(response.body.user).not.toHaveProperty("password");

        // Save for later tests
        customerToken = response.body.accessToken;
        customerUserId = response.body.user.id;
      });

      it("should register new seller successfully", async () => {
        const registerDto = {
          email: "seller@test.com",
          username: "testseller",
          password: "password123",
        };

        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send(registerDto)
          .expect(201);

        adminToken = response.body.accessToken;
        adminUserId = response.body.user.id;

        // Manually update role to ADMIN for testing
        await prisma.user.update({
          where: { id: adminUserId },
          data: { role: "ADMIN" },
        });
      });

      it("should reject duplicate email", async () => {
        const registerDto = {
          email: "test@test.com",
          username: "user1",
          password: "password123",
        };

        // Register first time - success
        await request(app.getHttpServer())
          .post("/auth/register")
          .send(registerDto)
          .expect(201);

        // Register same email - should fail
        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send({ ...registerDto, username: "user2" })
          .expect(409);

        expect(response.body.message).toMatch(
          /already|Email already registered/
        );
      });

      it("should reject duplicate username", async () => {
        const registerDto = {
          email: "user1@test.com",
          username: "testuser",
          password: "password123",
        };

        await request(app.getHttpServer())
          .post("/auth/register")
          .send(registerDto)
          .expect(201);

        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send({ ...registerDto, email: "user2@test.com" })
          .expect(409);

        expect(response.body.message).toMatch(/already|Username already taken/);
      });

      it("should reject invalid email format", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "invalid-email",
            username: "testuser",
            password: "password123",
          })
          .expect(400);

        const message = Array.isArray(response.body.message)
          ? response.body.message[0]
          : response.body.message;
        expect(message).toContain("email");
      });

      it("should reject short password", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "test@test.com",
            username: "testuser",
            password: "123", // Too short
          })
          .expect(400);

        const message = Array.isArray(response.body.message)
          ? response.body.message[0]
          : response.body.message;
        expect(message.toLowerCase()).toContain("password");
      });
    });

    /**
     * TEST: User Login
     */
    describe("POST /auth/login", () => {
      beforeEach(async () => {
        // Create test user
        await request(app.getHttpServer()).post("/auth/register").send({
          email: "login@test.com",
          username: "loginuser",
          password: "password123",
        });
      });

      it("should login with email", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/login")
          .send({
            identifier: "login@test.com",
            password: "password123",
          })
          .expect(200);

        expect(response.body).toHaveProperty("accessToken");
        expect(response.body).toHaveProperty("refreshToken");
        expect(response.body).toHaveProperty("user");
      });

      it("should login with username", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/login")
          .send({
            identifier: "loginuser",
            password: "password123",
          })
          .expect(200);

        expect(response.body).toHaveProperty("accessToken");
      });

      it("should reject wrong password", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/login")
          .send({
            identifier: "login@test.com",
            password: "wrongpassword",
          })
          .expect(401);

        expect(response.body.message).toContain("Invalid credentials");
      });

      it("should reject non-existent user", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/login")
          .send({
            identifier: "nonexistent@test.com",
            password: "password123",
          })
          .expect(401);

        expect(response.body.message).toContain("Invalid credentials");
      });
    });

    /**
     * TEST: Token Refresh
     */
    describe("POST /auth/refresh", () => {
      let refreshToken: string;

      beforeEach(async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "refresh@test.com",
            username: "refreshuser",
            password: "password123",
          });

        refreshToken = response.body.refreshToken;
      });

      it("should refresh access token", async () => {
        const response = await request(app.getHttpServer())
          .post("/auth/refresh")
          .send({ refreshToken })
          .expect(200);

        expect(response.body).toHaveProperty("accessToken");
        expect(response.body.accessToken).toBeTruthy();
      });

      it("should reject invalid refresh token", async () => {
        await request(app.getHttpServer())
          .post("/auth/refresh")
          .send({ refreshToken: "invalid-token" })
          .expect(401);
      });
    });
  });

  // ============================================================================
  // PRODUCTS TESTS
  // ============================================================================

  describe("Products Module", () => {
    beforeEach(async () => {
      // Create admin user
      const adminResponse = await request(app.getHttpServer())
        .post("/auth/register")
        .send({
          email: "admin@test.com",
          username: "admin",
          password: "password123",
        });

      adminToken = adminResponse.body.accessToken;
      adminUserId = adminResponse.body.user.id;

      // Manually set role to ADMIN in database
      await prisma.user.update({
        where: { id: adminUserId },
        data: { role: "ADMIN" },
      });
    });

    describe("POST /products", () => {
      it("should create product as admin", async () => {
        const createProductDto = {
          name: "Test Pepper",
          description: "High quality pepper",
          price: 50000,
          stock: 100,
          category: "SPICES",
        };

        const response = await request(app.getHttpServer())
          .post("/products")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(createProductDto)
          .expect(201);

        expect(response.body).toHaveProperty("id");
        expect(response.body.name).toBe(createProductDto.name);
        expect(response.body.price).toBe(createProductDto.price);
        expect(response.body).toHaveProperty("sku");
        expect(response.body.sellerId).toBe(adminUserId);

        testProduct = response.body;
      });

      it("should reject product creation without auth", async () => {
        await request(app.getHttpServer())
          .post("/products")
          .send({
            name: "Test Product",
            price: 50000,
            stock: 100,
          })
          .expect(401);
      });

      it("should reject invalid price", async () => {
        await request(app.getHttpServer())
          .post("/products")
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            name: "Test Product",
            price: -100, // Negative price
            stock: 100,
            category: "SPICES",
          })
          .expect(400);
      });
    });

    describe("GET /products", () => {
      beforeEach(async () => {
        // Create test products
        for (let i = 1; i <= 15; i++) {
          await prisma.product.create({
            data: {
              name: `Product ${i}`,
              description: `Description ${i}`,
              price: 10000 * i,
              stock: 50 + i,
              category: i % 2 === 0 ? "SPICES" : "HERBS",
              sku: `TEST-${i.toString().padStart(3, "0")}`,
              sellerId: adminUserId,
            },
          });
        }
      });

      it("should get all products (public)", async () => {
        const response = await request(app.getHttpServer())
          .get("/products")
          .expect(200);

        expect(response.body).toHaveProperty("products");
        expect(response.body).toHaveProperty("pagination");
        expect(Array.isArray(response.body.products)).toBe(true);
        expect(response.body.products.length).toBeGreaterThan(0);
      });

      it("should paginate products", async () => {
        const response = await request(app.getHttpServer())
          .get("/products?page=1&limit=5")
          .expect(200);

        expect(response.body.products.length).toBe(5);
        expect(response.body.pagination.page).toBe(1);
        expect(response.body.pagination.limit).toBe(5);
        expect(response.body.pagination.total).toBe(15);
        expect(response.body.pagination.totalPages).toBe(3);
      });

      it("should filter by category", async () => {
        const response = await request(app.getHttpServer())
          .get("/products?category=SPICES")
          .expect(200);

        response.body.products.forEach((product: any) => {
          expect(product.category).toBe("SPICES");
        });
      });

      it("should filter by price range", async () => {
        const response = await request(app.getHttpServer())
          .get("/products?minPrice=50000&maxPrice=100000")
          .expect(200);

        response.body.products.forEach((product: any) => {
          expect(product.price).toBeGreaterThanOrEqual(50000);
          expect(product.price).toBeLessThanOrEqual(100000);
        });
      });

      it("should search by name", async () => {
        const response = await request(app.getHttpServer())
          .get("/products?search=Product")
          .expect(200);

        expect(response.body.products.length).toBeGreaterThan(0);
      });

      it("should sort by price ascending", async () => {
        const response = await request(app.getHttpServer())
          .get("/products?sortBy=price_asc")
          .expect(200);

        const prices = response.body.products.map((p: any) => p.price);
        const sortedPrices = [...prices].sort((a, b) => a - b);
        expect(prices).toEqual(sortedPrices);
      });
    });

    describe("GET /products/:id", () => {
      beforeEach(async () => {
        testProduct = await prisma.product.create({
          data: {
            name: "Detail Test Product",
            description: "Test description",
            price: 75000,
            stock: 50,
            category: "SPICES",
            sku: "DETAIL-001",
            sellerId: adminUserId,
          },
        });
      });

      it("should get product by id", async () => {
        const response = await request(app.getHttpServer())
          .get(`/products/${testProduct.id}`)
          .expect(200);

        expect(response.body.id).toBe(testProduct.id);
        expect(response.body.name).toBe(testProduct.name);
        expect(response.body).toHaveProperty("seller");
      });

      it("should return 404 for non-existent product", async () => {
        await request(app.getHttpServer())
          .get("/products/non-existent-id")
          .expect(404);
      });
    });

    describe("PUT /products/:id", () => {
      beforeEach(async () => {
        testProduct = await prisma.product.create({
          data: {
            name: "Update Test Product",
            description: "Original description",
            price: 60000,
            stock: 40,
            category: "SPICES",
            sku: "UPDATE-001",
            sellerId: adminUserId,
          },
        });
      });

      it("should update own product", async () => {
        const updateDto = {
          name: "Updated Name",
          price: 70000,
        };

        const response = await request(app.getHttpServer())
          .put(`/products/${testProduct.id}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(updateDto)
          .expect(200);

        expect(response.body.name).toBe(updateDto.name);
        expect(response.body.price).toBe(updateDto.price);
        expect(response.body.description).toBe(testProduct.description); // Unchanged
      });

      it("should reject update without auth", async () => {
        await request(app.getHttpServer())
          .put(`/products/${testProduct.id}`)
          .send({ name: "Updated" })
          .expect(401);
      });
    });

    describe("DELETE /products/:id", () => {
      beforeEach(async () => {
        testProduct = await prisma.product.create({
          data: {
            name: "Delete Test Product",
            description: "To be deleted",
            price: 50000,
            stock: 30,
            category: "SPICES",
            sku: "DELETE-001",
            sellerId: adminUserId,
          },
        });
      });

      it("should delete own product", async () => {
        await request(app.getHttpServer())
          .delete(`/products/${testProduct.id}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .expect(200);

        // Verify deletion
        const product = await prisma.product.findUnique({
          where: { id: testProduct.id },
        });
        expect(product).toBeNull();
      });
    });
  });

  // ============================================================================
  // CART TESTS
  // ============================================================================

  describe("Cart Module", () => {
    beforeEach(async () => {
      // Create customer
      const customerResponse = await request(app.getHttpServer())
        .post("/auth/register")
        .send({
          email: "customer@test.com",
          username: "customer",
          password: "password123",
        });

      customerToken = customerResponse.body.accessToken;
      customerUserId = customerResponse.body.user.id;

      // Create admin (acts as seller)
      const adminResponse = await request(app.getHttpServer())
        .post("/auth/register")
        .send({
          email: "admin@test.com",
          username: "admin",
          password: "password123",
        });

      adminToken = adminResponse.body.accessToken;
      adminUserId = adminResponse.body.user.id;

      await prisma.user.update({
        where: { id: adminUserId },
        data: { role: "ADMIN" },
      });

      // Create test product
      testProduct = await prisma.product.create({
        data: {
          name: "Cart Test Product",
          description: "For cart testing",
          price: 50000,
          stock: 100,
          category: "SPICES",
          sku: "CART-001",
          sellerId: adminUserId,
        },
      });
    });

    describe("POST /cart/items", () => {
      it("should add item to cart", async () => {
        const response = await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 2,
          })
          .expect(201);

        expect(response.body).toHaveProperty("id");
        expect(response.body).toHaveProperty("product");
        expect(response.body.quantity).toBe(2);
        expect(response.body.product.id).toBe(testProduct.id);
      });

      it("should update quantity if product already in cart", async () => {
        // Add first time
        await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 2,
          });

        // Add again
        const response = await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 3,
          })
          .expect(201);

        expect(response.body).toHaveProperty("quantity");
        expect(response.body.quantity).toBe(5); // 2 + 3
      });

      it("should reject if quantity exceeds stock", async () => {
        await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 101, // Stock is 100
          })
          .expect(400);
      });

      it("should reject without auth", async () => {
        await request(app.getHttpServer())
          .post("/cart/items")
          .send({
            productId: testProduct.id,
            quantity: 2,
          })
          .expect(401);
      });
    });

    describe("GET /cart", () => {
      beforeEach(async () => {
        // Add items to cart
        await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 3,
          });
      });

      it("should get current user cart", async () => {
        const response = await request(app.getHttpServer())
          .get("/cart")
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("items");
        expect(response.body).toHaveProperty("total");
        expect(response.body).toHaveProperty("itemCount");
        expect(response.body.items.length).toBe(1);
        expect(response.body.itemCount).toBeGreaterThan(0);
        expect(response.body.total).toBeGreaterThan(0);
      });

      it("should return empty cart for new user", async () => {
        // Create new user
        const newUserResponse = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "newuser@test.com",
            username: "newuser",
            password: "password123",
          });

        const response = await request(app.getHttpServer())
          .get("/cart")
          .set("Authorization", `Bearer ${newUserResponse.body.accessToken}`)
          .expect(200);

        expect(response.body.items).toEqual([]);
        expect(response.body.total).toBe(0);
        expect(response.body.itemCount).toBe(0);
      });
    });

    describe("PATCH /cart/items/:id", () => {
      let cartItemId: string;

      beforeEach(async () => {
        const cart = await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 2,
          });

        cartItemId = cart.body.id; // Response from add to cart is the cart item itself
      });

      it("should update cart item quantity", async () => {
        const response = await request(app.getHttpServer())
          .patch(`/cart/items/${cartItemId}`)
          .set("Authorization", `Bearer ${customerToken}`)
          .send({ quantity: 5 })
          .expect(200);

        expect(response.body).toHaveProperty("quantity");
        expect(response.body.quantity).toBe(5);
      });

      it("should reject invalid quantity", async () => {
        await request(app.getHttpServer())
          .patch(`/cart/items/${cartItemId}`)
          .set("Authorization", `Bearer ${customerToken}`)
          .send({ quantity: 0 })
          .expect(400);
      });
    });

    describe("DELETE /cart/items/:id", () => {
      let cartItemId: string;

      beforeEach(async () => {
        const cart = await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 2,
          });

        cartItemId = cart.body.id; // Response from add to cart is the cart item itself
      });

      it("should remove item from cart", async () => {
        const response = await request(app.getHttpServer())
          .delete(`/cart/items/${cartItemId}`)
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("message");
      });
    });

    describe("DELETE /cart", () => {
      beforeEach(async () => {
        await request(app.getHttpServer())
          .post("/cart/items")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            productId: testProduct.id,
            quantity: 2,
          });
      });

      it("should clear entire cart", async () => {
        const response = await request(app.getHttpServer())
          .delete("/cart")
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body.message).toContain("cleared");

        // Verify cart is empty
        const cart = await request(app.getHttpServer())
          .get("/cart")
          .set("Authorization", `Bearer ${customerToken}`);

        expect(cart.body.items.length).toBe(0);
      });
    });
  });

  // ============================================================================
  // ORDERS TESTS
  // ============================================================================

  describe("Orders Module", () => {
    beforeEach(async () => {
      // Create customer
      const customerResponse = await request(app.getHttpServer())
        .post("/auth/register")
        .send({
          email: "customer@test.com",
          username: "customer",
          password: "password123",
        });

      customerToken = customerResponse.body.accessToken;
      customerUserId = customerResponse.body.user.id;

      // Create admin/seller
      const adminResponse = await request(app.getHttpServer())
        .post("/auth/register")
        .send({
          email: "admin@test.com",
          username: "admin",
          password: "password123",
        });

      adminToken = adminResponse.body.accessToken;
      adminUserId = adminResponse.body.user.id;

      await prisma.user.update({
        where: { id: adminUserId },
        data: { role: "ADMIN", email: "admin@test.com" },
      });

      // Create test product
      testProduct = await prisma.product.create({
        data: {
          name: "Order Test Product",
          description: "For order testing",
          price: 50000,
          stock: 100,
          category: "SPICES",
          sku: "ORDER-001",
          sellerId: adminUserId,
        },
      });

      // Add product to customer's cart
      await request(app.getHttpServer())
        .post("/cart/items")
        .set("Authorization", `Bearer ${customerToken}`)
        .send({
          productId: testProduct.id,
          quantity: 2,
        });
    });

    describe("POST /orders", () => {
      it("should create order from cart (complete checkout flow)", async () => {
        const shippingAddress = {
          fullName: "John Doe",
          phone: "08123456789",
          address: "Jl. Test No. 123",
          city: "Jakarta",
          postalCode: "12345",
          country: "Indonesia",
        };

        const response = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send(shippingAddress)
          .expect(201);

        // Assert order structure
        expect(response.body).toHaveProperty("id");
        expect(response.body).toHaveProperty("orderNumber");
        expect(response.body.orderNumber).toMatch(/^ORD-/);
        expect(response.body.status).toBe("PENDING");
        expect(response.body.totalAmount).toBe(100000); // 2 * 50000

        // Assert items
        expect(response.body.items).toBeDefined();
        expect(response.body.items.length).toBe(1);
        expect(response.body.items[0].quantity).toBe(2);
        expect(response.body.items[0].priceAtPurchase).toBe(50000);

        // Assert shipping address
        expect(response.body.shippingAddress).toBeDefined();
        expect(response.body.shippingAddress.fullName).toBe(
          shippingAddress.fullName
        );
        expect(response.body.shippingAddress.phone).toBe(shippingAddress.phone);

        testOrder = response.body;

        // Verify cart was cleared
        const cart = await request(app.getHttpServer())
          .get("/cart")
          .set("Authorization", `Bearer ${customerToken}`);

        expect(cart.body.items.length).toBe(0);

        // Verify stock was reduced
        const product = await prisma.product.findUnique({
          where: { id: testProduct.id },
        });
        expect(product!.stock).toBe(98); // 100 - 2
      });

      it("should reject if cart is empty", async () => {
        // Clear cart first
        await request(app.getHttpServer())
          .delete("/cart")
          .set("Authorization", `Bearer ${customerToken}`);

        const response = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          })
          .expect(400);

        expect(response.body.message).toContain("Cart is empty");
      });

      it("should reject if insufficient stock", async () => {
        // Update product stock to less than cart quantity
        await prisma.product.update({
          where: { id: testProduct.id },
          data: { stock: 1 }, // Cart has 2 items
        });

        const response = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          })
          .expect(400);

        expect(response.body.message).toContain("Insufficient stock");
      });

      it("should validate shipping address fields", async () => {
        const response = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John",
            // Missing required fields
          })
          .expect(400);

        expect(response.body.message).toBeDefined();
      });

      it("should validate postal code length", async () => {
        await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "123", // Too short (min 5)
            country: "Indonesia",
          })
          .expect(400);
      });
    });

    describe("GET /orders", () => {
      beforeEach(async () => {
        // Create order
        await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          });
      });

      it("should get user orders", async () => {
        const response = await request(app.getHttpServer())
          .get("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("orders");
        expect(Array.isArray(response.body.orders)).toBe(true);
        expect(response.body.orders[0]).toHaveProperty("orderNumber");
        expect(response.body.orders[0]).toHaveProperty("items");
      });

      it("should return empty array for user with no orders", async () => {
        // Create new user
        const newUserResponse = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "newuser@test.com",
            username: "newuser",
            password: "password123",
          });

        const response = await request(app.getHttpServer())
          .get("/orders")
          .set("Authorization", `Bearer ${newUserResponse.body.accessToken}`)
          .expect(200);

        expect(response.body.orders).toEqual([]);
      });
    });

    describe("GET /orders/seller", () => {
      beforeEach(async () => {
        // Customer creates order
        const orderResponse = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          });

        testOrder = orderResponse.body;
      });

      it("should get seller orders", async () => {
        const response = await request(app.getHttpServer())
          .get("/orders/seller")
          .set("Authorization", `Bearer ${adminToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("orders");
        expect(Array.isArray(response.body.orders)).toBe(true);
        expect(response.body.orders[0]).toHaveProperty("user"); // Customer info
        expect(response.body.orders[0]).toHaveProperty("items");
      });

      it("should return orders for any authenticated user", async () => {
        const response = await request(app.getHttpServer())
          .get("/orders/seller")
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("orders");
      });
    });

    describe("GET /orders/:id", () => {
      beforeEach(async () => {
        const orderResponse = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          });

        testOrder = orderResponse.body;
      });

      it("should get order details", async () => {
        const response = await request(app.getHttpServer())
          .get(`/orders/${testOrder.id}`)
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body.id).toBe(testOrder.id);
        expect(response.body).toHaveProperty("items");
        expect(response.body).toHaveProperty("shippingAddress");
      });

      it("should reject seller viewing other user order", async () => {
        await request(app.getHttpServer())
          .get(`/orders/${testOrder.id}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .expect(403);
      });

      it("should return 404 for non-existent order", async () => {
        await request(app.getHttpServer())
          .get("/orders/non-existent-id")
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(404);
      });
    });

    describe("PATCH /orders/:id/status", () => {
      beforeEach(async () => {
        const orderResponse = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          });

        testOrder = orderResponse.body;
      });

      it("should update order status (seller)", async () => {
        const response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "PROCESSING" })
          .expect(200);

        expect(response.body.status).toBe("PROCESSING");
      });

      it("should follow status flow: PENDING → PROCESSING → SHIPPED → DELIVERED", async () => {
        // PENDING → PROCESSING
        let response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "PROCESSING" })
          .expect(200);

        expect(response.body.status).toBe("PROCESSING");

        // PROCESSING → SHIPPED
        response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "SHIPPED" })
          .expect(200);

        expect(response.body.status).toBe("SHIPPED");

        // SHIPPED → DELIVERED
        response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "DELIVERED" })
          .expect(200);

        expect(response.body.status).toBe("DELIVERED");
      });

      it("should reject invalid status", async () => {
        await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "INVALID_STATUS" })
          .expect(400);
      });

      it("should reject customer updating status", async () => {
        await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${customerToken}`)
          .send({ status: "PROCESSING" })
          .expect(403);
      });
    });

    describe("PATCH /orders/:id/cancel", () => {
      beforeEach(async () => {
        const orderResponse = await request(app.getHttpServer())
          .post("/orders")
          .set("Authorization", `Bearer ${customerToken}`)
          .send({
            fullName: "John Doe",
            phone: "08123456789",
            address: "Test Address",
            city: "Jakarta",
            postalCode: "12345",
            country: "Indonesia",
          });

        testOrder = orderResponse.body;
      });

      it("should cancel pending order", async () => {
        const response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/cancel`)
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(200);

        expect(response.body).toHaveProperty("message");

        // Verify stock restored
        const product = await prisma.product.findUnique({
          where: { id: testProduct.id },
        });
        expect(product!.stock).toBe(100); // Back to original
      });

      it("should reject cancel if not PENDING", async () => {
        // Update to PROCESSING first
        await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/status`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({ status: "PROCESSING" });

        // Try to cancel
        const response = await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/cancel`)
          .set("Authorization", `Bearer ${customerToken}`)
          .expect(400);

        expect(response.body.message.toLowerCase()).toContain("pending");
      });

      it("should reject if not order owner", async () => {
        // Create another user
        const otherUserResponse = await request(app.getHttpServer())
          .post("/auth/register")
          .send({
            email: "other@test.com",
            username: "otheruser",
            password: "password123",
          });

        await request(app.getHttpServer())
          .patch(`/orders/${testOrder.id}/cancel`)
          .set("Authorization", `Bearer ${otherUserResponse.body.accessToken}`)
          .expect(403);
      });
    });
  });

  // ============================================================================
  // AUTHORIZATION TESTS
  // ============================================================================

  describe("Authorization & Security", () => {
    it("should protect all endpoints that require authentication", async () => {
      const protectedEndpoints = [
        { method: "get", path: "/cart" },
        { method: "post", path: "/cart/items" },
        { method: "post", path: "/orders" },
        { method: "get", path: "/orders" },
        { method: "post", path: "/products" },
      ];

      for (const endpoint of protectedEndpoints) {
        await request(app.getHttpServer())
          [endpoint.method](endpoint.path)
          .expect(401);
      }
    });

    it("should reject invalid JWT token", async () => {
      await request(app.getHttpServer())
        .get("/cart")
        .set("Authorization", "Bearer invalid-token")
        .expect(401);
    });

    it("should reject malformed Authorization header", async () => {
      await request(app.getHttpServer())
        .get("/cart")
        .set("Authorization", "InvalidFormat token")
        .expect(401);
    });
  });
});
