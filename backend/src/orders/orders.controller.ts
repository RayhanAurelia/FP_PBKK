// ============================================================================
// ORDERS CONTROLLER
// ============================================================================
// Mengelola order operations (create, read, update status)
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";
import { JwtAuthGuard } from "../auth/guards";
import { CurrentUser } from "../auth/decorators";

@Controller("orders")
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * POST /orders - Create new order
   * Create order from current user's cart
   */
  @Post()
  async createOrder(
    @CurrentUser("userId") userId: string,
    @Body() createOrderDto: CreateOrderDto
  ) {
    return this.ordersService.create(userId, createOrderDto);
  }

  /**
   * GET /orders - Get all orders for current user
   * Returns list of user's orders with items
   */
  @Get()
  async getUserOrders(@CurrentUser("userId") userId: string) {
    return this.ordersService.findAll(userId);
  }

  /**
   * GET /orders/seller - Get all orders for seller's products
   * Returns orders containing seller's products
   */
  @Get("seller")
  async getSellerOrders(@CurrentUser("userId") userId: string) {
    return this.ordersService.findSellerOrders(userId);
  }

  /**
   * GET /orders/:id - Get order details by ID
   * Returns order with items and shipping info
   */
  @Get(":id")
  async getOrderById(
    @CurrentUser("userId") userId: string,
    @Param("id") id: string
  ) {
    return this.ordersService.findOne(id, userId);
  }

  /**
   * PATCH /orders/:id/status - Update order status (seller only)
   * Update status of order containing seller's products
   */
  @Patch(":id/status")
  async updateOrderStatus(
    @CurrentUser("userId") userId: string,
    @Param("id") id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto
  ) {
    return this.ordersService.updateStatus(id, updateOrderStatusDto, userId);
  }

  /**
   * PATCH /orders/:id/cancel - Cancel order (user only)
   * Cancel order if status is PENDING
   */
  @Patch(":id/cancel")
  async cancelOrder(
    @CurrentUser("userId") userId: string,
    @Param("id") id: string
  ) {
    return this.ordersService.cancel(id, userId);
  }
}
