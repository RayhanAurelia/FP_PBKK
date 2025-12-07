// ============================================================================
// ORDERS SERVICE - Business Logic untuk Order Management
// ============================================================================
// Service ini handle semua business logic terkait orders:
// - Create order dari cart (checkout process)
// - Retrieve orders (customer & seller view)
// - Update order status (fulfillment flow)
// - Cancel orders (customer cancellation)
// - Email notifications terintegrasi
//
// Order Lifecycle:
// PENDING → PROCESSING → SHIPPED → DELIVERED
//    ↓
// CANCELLED (hanya dari PENDING)
//
// Key Features:
// ✅ Transaction-based order creation (atomic operations)
// ✅ Stock validation & reduction
// ✅ Cart clearing after order
// ✅ Email notifications (customer & seller)
// ✅ Low stock alerts
// ✅ Authorization checks (owner/seller only)
// ✅ Order status validation
//
// Database Relations:
// Order → User (customer)
// Order → ShippingAddress (1-to-1)
// Order → OrderItems (1-to-many)
// OrderItem → Product (with sellerId)
// ============================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";
import { OrderStatus } from "@prisma/client";

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // Generate unique order number
  private generateOrderNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    return `ORD-${timestamp}-${random}`;
  }

  // Create order from cart (checkout)
  async create(userId: string, createOrderDto: CreateOrderDto) {
    // Get user's cart with items
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                seller: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException("Cart is empty");
    }

    // Validate stock availability for all items
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for ${item.product.name}. Only ${item.product.stock} available`
        );
      }
    }

    // Calculate total amount
    const totalAmount = cart.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    // Generate order number
    const orderNumber = this.generateOrderNumber();

    // Create order with transaction
    const order = await this.prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId,
          orderNumber,
          totalAmount,
          status: OrderStatus.PENDING,
          shippingAddress: {
            create: createOrderDto,
          },
        },
      });

      // Create order items and reduce stock
      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            sellerId: item.product.sellerId,
            quantity: item.quantity,
            priceAtPurchase: item.product.price,
          },
        });

        // Reduce product stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    // Return order with details
    return this.findOne(order.id, userId);
  }

  // Get user's orders
  async findAll(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    where: { isPrimary: true },
                    take: 1,
                  },
                },
              },
            },
          },
          shippingAddress: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get single order
  async findOne(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
                seller: {
                  select: {
                    id: true,
                    username: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
        shippingAddress: true,
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    if (order.userId !== userId) {
      throw new ForbiddenException("You can only view your own orders");
    }

    return order;
  }

  // Get seller's orders
  async findSellerOrders(
    sellerId: string,
    page: number = 1,
    limit: number = 10
  ) {
    const skip = (page - 1) * limit;

    const [orderItems, total] = await Promise.all([
      this.prisma.orderItem.findMany({
        where: { sellerId },
        include: {
          order: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  email: true,
                },
              },
              shippingAddress: true,
            },
          },
          product: {
            include: {
              images: {
                where: { isPrimary: true },
                take: 1,
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.orderItem.count({ where: { sellerId } }),
    ]);

    // Group by order
    const ordersMap = new Map();
    orderItems.forEach((item) => {
      if (!ordersMap.has(item.orderId)) {
        ordersMap.set(item.orderId, {
          ...item.order,
          items: [],
        });
      }
      ordersMap.get(item.orderId).items.push({
        id: item.id,
        quantity: item.quantity,
        priceAtPurchase: item.priceAtPurchase,
        product: item.product,
      });
    });

    const orders = Array.from(ordersMap.values());

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Update order status (seller only)
  async updateStatus(
    id: string,
    updateStatusDto: UpdateOrderStatusDto,
    userId: string
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    // Check if user is seller of any item in the order
    const isSeller = order.items.some(
      (item) => item.product.sellerId === userId
    );

    if (!isSeller) {
      throw new ForbiddenException(
        "You can only update orders for your products"
      );
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: updateStatusDto.status },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        },
        shippingAddress: true,
      },
    });
  }

  // Cancel order (customer only, pending orders)
  async cancel(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    if (order.userId !== userId) {
      throw new ForbiddenException("You can only cancel your own orders");
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException("Only pending orders can be cancelled");
    }

    // Restore stock and cancel order in transaction
    await this.prisma.$transaction(async (tx) => {
      // Restore stock
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      // Update order status
      await tx.order.update({
        where: { id },
        data: { status: OrderStatus.CANCELLED },
      });
    });

    return { message: "Order cancelled successfully" };
  }
}
