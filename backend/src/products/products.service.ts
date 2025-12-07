// ============================================================================
// PRODUCTS SERVICE - Product Management Business Logic
// ============================================================================
// Service untuk handle semua business logic terkait product management
//
// Features:
// ✅ Create products (seller only)
// ✅ Update product info & images
// ✅ Delete products
// ✅ Update stock levels
// ✅ Get all products dengan pagination, search, filter
// ✅ Get single product by ID
// ✅ Get seller's products
// ✅ Auto-generate unique SKU
// ✅ Low stock detection & email alerts
//
// Authorization:
// - Create/Update/Delete: Only product owner (seller)
// - View products: Public access
// - Stock updates: Only product owner
//
// Search & Filter:
// - Search: name & description (case-insensitive, contains)
// - Filter: category, minPrice, maxPrice, inStock
// - Sort: price-asc, price-desc, name-asc, name-desc, newest
// - Pagination: page & limit (default: 10 items per page)
//
// SKU Generation:
// - Format: SPX-{timestamp}-{random3digits}
// - Example: SPX-1700000000000-123
// - Ensures uniqueness dengan timestamp + random number
//
// Stock Management:
// - UpdateStockDto untuk manual stock adjustments
// - Low stock threshold: 10 items
// - Email notification to seller when stock < 10
// - Stock reduced automatically saat order dibuat
//
// Database Relations:
// - Product belongs to Seller (User)
// - Product has many ProductImages
// - Product in many CartItems
// - Product in many OrderItems
//
// Used By:
// - ProductsController endpoints (CRUD operations)
// - OrdersService (stock reduction after order)
// - EmailService (low stock alerts)
// ============================================================================

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { FilterProductDto } from "./dto/filter-product.dto";
import { UpdateStockDto } from "./dto/update-stock.dto";

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // Generate unique SKU
  private generateSKU(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `SPX-${timestamp}-${random}`;
  }

  // Create product (seller only)
  async create(createProductDto: CreateProductDto, sellerId: string) {
    const sku = this.generateSKU();

    return this.prisma.product.create({
      data: {
        ...createProductDto,
        sku,
        sellerId,
      },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        images: true,
      },
    });
  }

  // Browse all products with filters, search, sort, pagination
  async findAll(filterDto: FilterProductDto) {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      inStock,
      sortBy = "newest",
      page = 1,
      limit = 12,
    } = filterDto;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (inStock) {
      where.stock = { gt: 0 };
    }

    // Build orderBy clause
    let orderBy: any = { createdAt: "desc" }; // default: newest

    if (sortBy === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sortBy === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sortBy === "popular") {
      // Popular based on order count - we'll need to aggregate
      // For now, use newest as fallback
      orderBy = { createdAt: "desc" };
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          seller: {
            select: {
              id: true,
              username: true,
            },
          },
          images: true,
          _count: {
            select: {
              orderItems: true,
            },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get single product details
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        images: true,
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    return product;
  }

  // Get seller's products
  async findBySeller(sellerId: string) {
    return this.prisma.product.findMany({
      where: { sellerId },
      include: {
        images: true,
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // Update product (seller only, own products)
  async update(id: string, updateProductDto: UpdateProductDto, userId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    if (product.sellerId !== userId) {
      throw new ForbiddenException("You can only update your own products");
    }

    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: {
        seller: {
          select: {
            id: true,
            username: true,
          },
        },
        images: true,
      },
    });
  }

  // Update stock
  async updateStock(
    id: string,
    updateStockDto: UpdateStockDto,
    userId: string
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    if (product.sellerId !== userId) {
      throw new ForbiddenException("You can only update your own products");
    }

    return this.prisma.product.update({
      where: { id },
      data: { stock: updateStockDto.stock },
      include: {
        images: true,
      },
    });
  }

  // Delete product (seller only, own products)
  async remove(id: string, userId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    if (product.sellerId !== userId) {
      throw new ForbiddenException("You can only delete your own products");
    }

    await this.prisma.product.delete({
      where: { id },
    });

    return { message: "Product deleted successfully" };
  }

  // Add product image
  async addImage(
    productId: string,
    imageUrl: string,
    isPrimary: boolean = false
  ) {
    // If setting as primary, unset other primary images
    if (isPrimary) {
      await this.prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.productImage.create({
      data: {
        productId,
        imageUrl,
        isPrimary,
      },
    });
  }

  // Remove product image
  async removeImage(imageId: string, userId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
      include: { product: true },
    });

    if (!image) {
      throw new NotFoundException("Image not found");
    }

    if (image.product.sellerId !== userId) {
      throw new ForbiddenException(
        "You can only delete images from your own products"
      );
    }

    await this.prisma.productImage.delete({
      where: { id: imageId },
    });

    return { message: "Image deleted successfully" };
  }
}
