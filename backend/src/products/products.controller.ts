// ============================================================================
// PRODUCTS CONTROLLER - Product Management API Endpoints
// ============================================================================
// REST API endpoints untuk product CRUD & browsing
//
// Base Route: /products
// Authentication: Mixed (some public, some require auth)
//
// Endpoints:
// - POST   /products              - Create product (seller only)
// - GET    /products              - Browse/search products (public)
// - GET    /products/:id          - Get single product (public)
// - PUT    /products/:id          - Update product (owner only)
// - DELETE /products/:id          - Delete product (owner only)
// - PATCH  /products/:id/stock    - Update stock (owner only)
// - GET    /products/seller/me    - Get my products (seller)
//
// Query Parameters (GET /products):
// - search: Search by name/description
// - category: Filter by category
// - minPrice: Minimum price filter
// - maxPrice: Maximum price filter
// - inStock: Show only in-stock items
// - page: Page number (default: 1)
// - limit: Items per page (default: 10)
// - sortBy: price-asc, price-desc, name-asc, name-desc, newest
//
// Authorization Rules:
// - Browse/View: Public access (no auth required)
// - Create: Authenticated sellers only
// - Update/Delete: Only product owner (seller who created it)
// - Stock Update: Only product owner
//
// Request/Response Examples:
//
// POST /products
// Body: { name: "Terasi", description: "...", price: 25000, category: "Bumbu", stock: 50 }
// Response: { id: "cm3rj...", name: "Terasi", ..., sku: "SPX-1700000000000-123" }
//
// GET /products?search=terasi&category=Bumbu&page=1&limit=10
// Response: { products: [...], total: 5, page: 1, limit: 10 }
//
// Used By:
// - Frontend shop page (product browsing)
// - Product detail page
// - Seller product management
// - Cart & order systems
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { FilterProductDto } from "./dto/filter-product.dto";
import { UpdateStockDto } from "./dto/update-stock.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";

@Controller("products")
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Create product (authenticated sellers)
  @Post()
  create(
    @Body() createProductDto: CreateProductDto,
    @CurrentUser("userId") userId: string
  ) {
    return this.productsService.create(createProductDto, userId);
  }

  // Browse all products (public)
  @Public()
  @Get()
  findAll(@Query() filterDto: FilterProductDto) {
    return this.productsService.findAll(filterDto);
  }

  // Get single product (public)
  @Public()
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.productsService.findOne(id);
  }

  // Get seller's products
  @Get("seller/my-products")
  findBySeller(@CurrentUser("userId") userId: string) {
    return this.productsService.findBySeller(userId);
  }

  // Update product
  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser("userId") userId: string
  ) {
    return this.productsService.update(id, updateProductDto, userId);
  }

  // Update stock
  @Patch(":id/stock")
  updateStock(
    @Param("id") id: string,
    @Body() updateStockDto: UpdateStockDto,
    @CurrentUser("userId") userId: string
  ) {
    return this.productsService.updateStock(id, updateStockDto, userId);
  }

  // Delete product
  @Delete(":id")
  remove(@Param("id") id: string, @CurrentUser("userId") userId: string) {
    return this.productsService.remove(id, userId);
  }

  // Add product images
  @Post(":id/images")
  @UseInterceptors(FilesInterceptor("images", 5))
  async addImages(
    @Param("id") id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser("userId") userId: string
  ) {
    // This will be implemented with upload service
    // For now, return placeholder
    return { message: "Image upload will be implemented with upload service" };
  }

  // Delete product image
  @Delete("images/:imageId")
  removeImage(
    @Param("imageId") imageId: string,
    @CurrentUser("userId") userId: string
  ) {
    return this.productsService.removeImage(imageId, userId);
  }
}
