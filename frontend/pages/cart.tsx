// ============================================================================
// CART PAGE - Shopping Cart Management
// ============================================================================
// Halaman untuk manage shopping cart sebelum checkout
//
// Fitur:
// ✅ Display all cart items dengan detail
// ✅ Update quantity per item (increment/decrement)
// ✅ Remove individual items
// ✅ Clear entire cart
// ✅ Calculate total price real-time
// ✅ Stock validation (tidak bisa exceed available stock)
// ✅ Navigate to checkout
// ✅ Back to shop untuk continue shopping
//
// API Integration:
// - GET /cart - Fetch user's cart
// - PATCH /cart/items/:id - Update item quantity
// - DELETE /cart/items/:id - Remove item
// - DELETE /cart - Clear all items
//
// State Management:
// - cart: Cart object dengan items array
// - loading: Loading state untuk fetch/update
//
// User Flow:
// 1. View all items in cart
// 2. Adjust quantities (dengan validasi stock)
// 3. Remove unwanted items
// 4. Review total price
// 5. Proceed to checkout atau back to shop
//
// Validation:
// - Quantity minimum: 1
// - Quantity maximum: product.stock
// - Empty cart: Show empty state dengan CTA back to shop
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaShoppingCart,
  FaTrash,
  FaPlus,
  FaMinus,
  FaArrowLeft,
  FaShoppingBag,
} from "react-icons/fa";
import { IoStorefront } from "react-icons/io5";
import Layout from "@/components/Layout";

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    images: { imageUrl: string; isPrimary: boolean }[];
    seller: {
      id: string;
      username: string;
    };
  };
};

type Cart = {
  id: string;
  items: CartItem[];
  total: number;
  itemCount: number;
};

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get("/cart");
      setCart(response.data);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      setUpdating(itemId);
      await api.patch(`/cart/items/${itemId}`, { quantity: newQuantity });
      await fetchCart();
    } catch (error) {
      console.error("Error updating quantity:", error);
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setUpdating(itemId);
      await api.delete(`/cart/items/${itemId}`);
      await fetchCart();
    } catch (error) {
      console.error("Error removing item:", error);
    } finally {
      setUpdating(null);
    }
  };

  const clearCart = async () => {
    if (!confirm("Are you sure you want to clear your cart?")) return;

    try {
      setLoading(true);
      await api.delete("/cart");
      await fetchCart();
    } catch (error) {
      console.error("Error clearing cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = () => {
    if (!cart || cart.items.length === 0) return;
    router.push("/checkout");
  };

  if (loading) {
    return (
      <Layout>
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>
            Loading cart...
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#000",
          paddingTop: "100px",
          paddingBottom: "4rem",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 2rem",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "2rem",
              paddingBottom: "1.5rem",
              borderBottom: "2px solid #1a1a1a",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <button
                onClick={() => router.push("/shop")}
                style={{
                  background: "transparent",
                  border: "2px solid #2a2a2a",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  color: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#E50914";
                  e.currentTarget.style.backgroundColor = "#1a1a1a";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#2a2a2a";
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <FaArrowLeft />
              </button>
              <div>
                <h1
                  style={{
                    fontSize: "2.5rem",
                    fontWeight: "700",
                    color: "#fff",
                    margin: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <FaShoppingCart style={{ color: "#E50914" }} />
                  Shopping Cart
                </h1>
                <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
                  {cart?.itemCount || 0} item(s) in your cart
                </p>
              </div>
            </div>

            {cart && cart.items.length > 0 && (
              <button
                onClick={clearCart}
                style={{
                  background: "transparent",
                  border: "2px solid #E50914",
                  borderRadius: "8px",
                  padding: "0.75rem 1.5rem",
                  color: "#E50914",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#E50914";
                  e.currentTarget.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#E50914";
                }}
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* Empty Cart */}
          {!cart || cart.items.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "6rem 2rem",
                backgroundColor: "#0a0a0a",
                borderRadius: "12px",
                border: "2px solid #1a1a1a",
              }}
            >
              <FaShoppingCart
                style={{
                  fontSize: "5rem",
                  color: "#2a2a2a",
                  marginBottom: "1.5rem",
                }}
              />
              <h2
                style={{
                  fontSize: "2rem",
                  color: "#fff",
                  marginBottom: "0.5rem",
                }}
              >
                Your cart is empty
              </h2>
              <p style={{ color: "#888", marginBottom: "2rem" }}>
                Add some products to get started
              </p>
              <button
                onClick={() => router.push("/shop")}
                style={{
                  backgroundColor: "#E50914",
                  border: "none",
                  borderRadius: "8px",
                  padding: "1rem 2rem",
                  color: "#fff",
                  fontSize: "1rem",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#b00710";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#E50914";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <IoStorefront />
                Continue Shopping
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 400px",
                gap: "2rem",
              }}
            >
              {/* Cart Items */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                {cart.items.map((item) => {
                  const primaryImage =
                    item.product.images.find((img) => img.isPrimary) ||
                    item.product.images[0];
                  const itemTotal = item.product.price * item.quantity;

                  return (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: "#0a0a0a",
                        border: "2px solid #1a1a1a",
                        borderRadius: "12px",
                        padding: "1.5rem",
                        display: "flex",
                        gap: "1.5rem",
                        opacity: updating === item.id ? 0.6 : 1,
                        transition: "all 0.3s ease",
                      }}
                    >
                      {/* Product Image */}
                      <div
                        onClick={() =>
                          router.push(`/products/${item.product.id}`)
                        }
                        style={{
                          width: "120px",
                          height: "120px",
                          borderRadius: "8px",
                          overflow: "hidden",
                          flexShrink: 0,
                          backgroundColor: "#1a1a1a",
                          cursor: "pointer",
                        }}
                      >
                        {primaryImage ? (
                          <img
                            src={primaryImage.imageUrl}
                            alt={item.product.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#4b5563",
                            }}
                          >
                            <IoStorefront style={{ fontSize: "2rem" }} />
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <div>
                            <h3
                              onClick={() =>
                                router.push(`/products/${item.product.id}`)
                              }
                              style={{
                                fontSize: "1.25rem",
                                fontWeight: "600",
                                color: "#fff",
                                margin: "0 0 0.25rem 0",
                                cursor: "pointer",
                                transition: "color 0.2s",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = "#E50914";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = "#fff";
                              }}
                            >
                              {item.product.name}
                            </h3>
                            <p
                              style={{
                                color: "#888",
                                margin: 0,
                                fontSize: "0.9rem",
                              }}
                            >
                              by {item.product.seller.username}
                            </p>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeItem(item.id)}
                            disabled={updating === item.id}
                            style={{
                              background: "transparent",
                              border: "none",
                              color: "#888",
                              cursor: "pointer",
                              fontSize: "1.2rem",
                              padding: "0.5rem",
                              transition: "color 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = "#E50914";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = "#888";
                            }}
                          >
                            <FaTrash />
                          </button>
                        </div>

                        <div
                          style={{
                            display: "inline-block",
                            backgroundColor: "#1a1a1a",
                            padding: "0.25rem 0.75rem",
                            borderRadius: "6px",
                            fontSize: "0.85rem",
                            color: "#888",
                            marginBottom: "1rem",
                            width: "fit-content",
                          }}
                        >
                          {item.product.category}
                        </div>

                        {/* Quantity and Price */}
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: "auto",
                          }}
                        >
                          {/* Quantity Controls */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.75rem",
                              backgroundColor: "#1a1a1a",
                              padding: "0.5rem 1rem",
                              borderRadius: "8px",
                              border: "2px solid #2a2a2a",
                            }}
                          >
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              disabled={
                                item.quantity <= 1 || updating === item.id
                              }
                              style={{
                                background: "transparent",
                                border: "none",
                                color: item.quantity <= 1 ? "#444" : "#fff",
                                cursor:
                                  item.quantity <= 1
                                    ? "not-allowed"
                                    : "pointer",
                                fontSize: "1rem",
                                padding: "0.25rem",
                                transition: "color 0.2s",
                              }}
                              onMouseEnter={(e) => {
                                if (item.quantity > 1) {
                                  e.currentTarget.style.color = "#E50914";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (item.quantity > 1) {
                                  e.currentTarget.style.color = "#fff";
                                }
                              }}
                            >
                              <FaMinus />
                            </button>

                            <span
                              style={{
                                color: "#fff",
                                fontWeight: "600",
                                minWidth: "30px",
                                textAlign: "center",
                              }}
                            >
                              {item.quantity}
                            </span>

                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              disabled={
                                item.quantity >= item.product.stock ||
                                updating === item.id
                              }
                              style={{
                                background: "transparent",
                                border: "none",
                                color:
                                  item.quantity >= item.product.stock
                                    ? "#444"
                                    : "#fff",
                                cursor:
                                  item.quantity >= item.product.stock
                                    ? "not-allowed"
                                    : "pointer",
                                fontSize: "1rem",
                                padding: "0.25rem",
                                transition: "color 0.2s",
                              }}
                              onMouseEnter={(e) => {
                                if (item.quantity < item.product.stock) {
                                  e.currentTarget.style.color = "#E50914";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (item.quantity < item.product.stock) {
                                  e.currentTarget.style.color = "#fff";
                                }
                              }}
                            >
                              <FaPlus />
                            </button>
                          </div>

                          {/* Price */}
                          <div style={{ textAlign: "right" }}>
                            <div style={{ color: "#888", fontSize: "0.85rem" }}>
                              Rp. {item.product.price.toFixed(2)} each
                            </div>
                            <div
                              style={{
                                color: "#fff",
                                fontSize: "1.5rem",
                                fontWeight: "700",
                              }}
                            >
                              Rp. {itemTotal.toFixed(2)}
                            </div>
                          </div>
                        </div>

                        {/* Stock Warning */}
                        {item.quantity >= item.product.stock && (
                          <div
                            style={{
                              color: "#E50914",
                              fontSize: "0.85rem",
                              marginTop: "0.5rem",
                            }}
                          >
                            Maximum stock reached
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div
                style={{
                  position: "sticky",
                  top: "100px",
                  height: "fit-content",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#0a0a0a",
                    border: "2px solid #1a1a1a",
                    borderRadius: "12px",
                    padding: "2rem",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "700",
                      color: "#fff",
                      marginBottom: "1.5rem",
                    }}
                  >
                    Order Summary
                  </h2>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "1rem",
                      paddingBottom: "1.5rem",
                      borderBottom: "1px solid #1a1a1a",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "#888",
                      }}
                    >
                      <span>Subtotal ({cart.itemCount} items)</span>
                      <span>Rp. {cart.total.toFixed(2)}</span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "#888",
                      }}
                    >
                      <span>Shipping</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "1.5rem",
                      fontWeight: "700",
                      color: "#fff",
                      marginBottom: "2rem",
                    }}
                  >
                    <span>Total</span>
                    <span style={{ color: "#E50914" }}>
                      Rp. {cart.total.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={handleCheckout}
                    style={{
                      width: "100%",
                      backgroundColor: "#E50914",
                      border: "none",
                      borderRadius: "8px",
                      padding: "1rem",
                      color: "#fff",
                      fontSize: "1.1rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                      transition: "all 0.3s ease",
                      marginBottom: "1rem",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#b00710";
                      e.currentTarget.style.transform = "scale(1.02)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#E50914";
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                  >
                    <FaShoppingBag />
                    Proceed to Checkout
                  </button>

                  <button
                    onClick={() => router.push("/shop")}
                    style={{
                      width: "100%",
                      backgroundColor: "transparent",
                      border: "2px solid #2a2a2a",
                      borderRadius: "8px",
                      padding: "1rem",
                      color: "#fff",
                      fontSize: "1rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#E50914";
                      e.currentTarget.style.backgroundColor = "#1a1a1a";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#2a2a2a";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
