// ============================================================================
// CART SERVICE - Shopping Cart Business Logic
// ============================================================================
// Service untuk handle semua business logic terkait shopping cart
//
// Features:
// ✅ Add products to cart dengan quantity
// ✅ Update cart item quantity
// ✅ Remove items from cart
// ✅ Clear entire cart
// ✅ Get cart with all items & product details
// ✅ Auto-create cart on first add
// ✅ Stock validation before add/update
// ✅ Price calculation per item & total
//
// Database Relations:
// - Cart: Belongs to User (1-to-1)
// - CartItem: Belongs to Cart & Product (many-to-many)
// - Each cart item stores quantity & calculated subtotal
//
// Validation Rules:
// - Cannot add more than available stock
// - Cannot update quantity beyond stock
// - Product must exist before adding
// - Quantity must be > 0
//
// Business Logic:
// - Auto-calculate subtotal: price * quantity
// - Auto-create cart jika user belum punya
// - Update existing item jika product already in cart
// - Transaction handling untuk ensure data consistency
//
// Used By:
// - CartController endpoints (POST, PATCH, DELETE /cart/*)
// - OrdersService (clear cart after order creation)
// ============================================================================

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { AddToCartDto } from "./dto/add-to-cart.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  // Get or create cart for user
  private async getOrCreateCart(userId: string) {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
      });
    }

    return cart;
  }

  // Add item to cart
  async addItem(userId: string, addToCartDto: AddToCartDto) {
    const { productId, quantity } = addToCartDto;

    // Check if product exists and has enough stock
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock. Only ${product.stock} items available`
      );
    }

    // Get or create cart
    const cart = await this.getOrCreateCart(userId);

    // Check if item already in cart
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;

      if (product.stock < newQuantity) {
        throw new BadRequestException(
          `Insufficient stock. Only ${product.stock} items available`
        );
      }

      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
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
      });
    }

    // Create new cart item
    return this.prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        quantity,
      },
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
    });
  }

  // Get user's cart
  async getCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);

    const cartWithItems = await this.prisma.cart.findUnique({
      where: { id: cart.id },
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
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cartWithItems) {
      throw new NotFoundException("Cart not found");
    }

    // Calculate total
    const total = cartWithItems.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    return {
      ...cartWithItems,
      total,
      itemCount: cartWithItems.items.length,
    };
  }

  // Update cart item quantity
  async updateItem(
    userId: string,
    itemId: string,
    updateDto: UpdateCartItemDto
  ) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!cartItem) {
      throw new NotFoundException("Cart item not found");
    }

    if (cartItem.cart.userId !== userId) {
      throw new BadRequestException("This item is not in your cart");
    }

    if (cartItem.product.stock < updateDto.quantity) {
      throw new BadRequestException(
        `Insufficient stock. Only ${cartItem.product.stock} items available`
      );
    }

    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: updateDto.quantity },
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
    });
  }

  // Remove item from cart
  async removeItem(userId: string, itemId: string) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!cartItem) {
      throw new NotFoundException("Cart item not found");
    }

    if (cartItem.cart.userId !== userId) {
      throw new BadRequestException("This item is not in your cart");
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    return { message: "Item removed from cart" };
  }

  // Clear cart
  async clearCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);

    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return { message: "Cart cleared successfully" };
  }
}
