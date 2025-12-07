// ============================================================================
// CART CONTROLLER - Shopping Cart API Endpoints
// ============================================================================
// REST API endpoints untuk shopping cart management
//
// Base Route: /cart
// Authentication: Required (JwtAuthGuard)
//
// Endpoints:
// - POST   /cart/items       - Add product to cart
// - GET    /cart             - Get user's cart with all items
// - PATCH  /cart/items/:id   - Update cart item quantity
// - DELETE /cart/items/:id   - Remove item from cart
// - DELETE /cart             - Clear entire cart
//
// Authorization:
// - All endpoints require authentication
// - Users can only access their own cart
// - userId extracted from JWT token via @CurrentUser decorator
//
// Request/Response Examples:
//
// POST /cart/items
// Body: { productId: "cm3rj...", quantity: 2 }
// Response: { id: 1, cartId: 1, productId: "cm3rj...", quantity: 2, subtotal: 50000, ... }
//
// GET /cart
// Response: {
//   id: 1,
//   userId: "cm3rj...",
//   items: [{ id: 1, quantity: 2, subtotal: 50000, product: {...} }],
//   total: 50000
// }
//
// PATCH /cart/items/:id
// Body: { quantity: 3 }
// Response: { id: 1, quantity: 3, subtotal: 75000, ... }
//
// Used By:
// - Frontend cart management (cart.tsx, shop.tsx, product detail)
// - Checkout process (checkout.tsx)
// ============================================================================

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common";
import { CartService } from "./cart.service";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

@Controller("cart")
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // Add item to cart
  @Post("items")
  addItem(
    @CurrentUser("userId") userId: string,
    @Body() addToCartDto: AddToCartDto
  ) {
    return this.cartService.addItem(userId, addToCartDto);
  }

  // Get user's cart
  @Get()
  getCart(@CurrentUser("userId") userId: string) {
    return this.cartService.getCart(userId);
  }

  // Update cart item quantity
  @Patch("items/:id")
  updateItem(
    @CurrentUser("userId") userId: string,
    @Param("id") id: string,
    @Body() updateDto: UpdateCartItemDto
  ) {
    return this.cartService.updateItem(userId, id, updateDto);
  }

  // Remove item from cart
  @Delete("items/:id")
  removeItem(@CurrentUser("userId") userId: string, @Param("id") id: string) {
    return this.cartService.removeItem(userId, id);
  }

  // Clear cart
  @Delete()
  clearCart(@CurrentUser("userId") userId: string) {
    return this.cartService.clearCart(userId);
  }
}
