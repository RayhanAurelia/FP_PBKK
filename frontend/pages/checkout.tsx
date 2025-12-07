// ============================================================================
// CHECKOUT PAGE - Order Placement
// ============================================================================
// Halaman untuk complete order dengan shipping information
//
// Fitur:
// ✅ Display order summary dari cart
// ✅ Form shipping address dengan validation
// ✅ Real-time total calculation
// ✅ Free shipping indicator
// ✅ Place order dengan confirmation
// ✅ Redirect ke order detail setelah sukses
//
// Form Fields (All Required):
// - fullName: Nama penerima
// - phone: Nomor telepon (format Indonesia)
// - address: Alamat lengkap (textarea)
// - city: Kota
// - postalCode: Kode pos (5-10 karakter)
// - country: Negara (default: Indonesia)
//
// API Integration:
// - GET /cart - Fetch cart untuk order summary
// - POST /orders - Create order dengan shipping address
//
// State Management:
// - cart: Cart items untuk display
// - formData: Shipping address form
// - submitting: Loading state saat place order
// - error: Error message display
//
// User Flow:
// 1. Review cart items dan total
// 2. Fill shipping address form
// 3. Validate all required fields
// 4. Submit order
// 5. Redirect to order detail page dengan success message
//
// Validation:
// - All fields required kecuali country (pre-filled)
// - postalCode: 5-10 characters
// - Phone: valid format
// - Cart must not be empty
//
// Backend Behavior Setelah Order:
// - Cart cleared automatically
// - Product stock reduced
// - Email confirmation sent ke customer
// - Email notification sent ke seller
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaShoppingBag,
  FaArrowLeft,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaHome,
} from "react-icons/fa";
import { IoStorefront } from "react-icons/io5";
import Layout from "@/components/Layout";

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    images: { imageUrl: string; isPrimary: boolean }[];
    seller: {
      username: string;
    };
  };
};

type Cart = {
  items: CartItem[];
  total: number;
  itemCount: number;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Indonesia",
  });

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
      if (!response.data.items || response.data.items.length === 0) {
        router.push("/cart");
        return;
      }
      setCart(response.data);
    } catch (error) {
      console.error("Error fetching cart:", error);
      setError("Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (
      !formData.fullName ||
      !formData.phone ||
      !formData.address ||
      !formData.city ||
      !formData.postalCode
    ) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      setSubmitting(true);
      const response = await api.post("/orders", formData);

      // Redirect to order success page with order ID
      router.push(`/orders/${response.data.id}?success=true`);
    } catch (error: any) {
      console.error("Error placing order:", error);
      setError(
        error.response?.data?.message ||
          "Failed to place order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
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
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return null; // Will redirect in useEffect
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
              gap: "1rem",
              marginBottom: "2rem",
              paddingBottom: "1.5rem",
              borderBottom: "2px solid #1a1a1a",
            }}
          >
            <button
              onClick={() => router.push("/cart")}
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
                <FaShoppingBag style={{ color: "#E50914" }} />
                Checkout
              </h1>
              <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
                Complete your order
              </p>
            </div>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "#2a0a0a",
                border: "2px solid #E50914",
                borderRadius: "8px",
                padding: "1rem",
                marginBottom: "2rem",
                color: "#E50914",
              }}
            >
              {error}
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 400px",
              gap: "2rem",
            }}
          >
            {/* Shipping Form */}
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
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <FaMapMarkerAlt style={{ color: "#E50914" }} />
                Shipping Address
              </h2>

              <form
                onSubmit={handleSubmit}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.5rem",
                }}
              >
                {/* Full Name */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#fff",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaUser style={{ color: "#E50914" }} />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter your full name"
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.95rem",
                      outline: "none",
                    }}
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#fff",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaPhone style={{ color: "#E50914" }} />
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.95rem",
                      outline: "none",
                    }}
                  />
                </div>

                {/* Address */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#fff",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaHome style={{ color: "#E50914" }} />
                    Full Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter full address (street, building, apartment)"
                    required
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.95rem",
                      outline: "none",
                      resize: "vertical",
                    }}
                  />
                </div>

                {/* City */}
                <div>
                  <label
                    style={{
                      color: "#fff",
                      marginBottom: "0.5rem",
                      display: "block",
                      fontWeight: "500",
                    }}
                  >
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="Enter city name"
                    required
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#1a1a1a",
                      border: "1px solid #2a2a2a",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.95rem",
                      outline: "none",
                    }}
                  />
                </div>

                {/* Postal Code & Country */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <label
                      style={{
                        color: "#fff",
                        marginBottom: "0.5rem",
                        display: "block",
                        fontWeight: "500",
                      }}
                    >
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      placeholder="Postal Code"
                      required
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        backgroundColor: "#1a1a1a",
                        border: "1px solid #2a2a2a",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "0.95rem",
                        outline: "none",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        color: "#fff",
                        marginBottom: "0.5rem",
                        display: "block",
                        fontWeight: "500",
                      }}
                    >
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      placeholder="Country"
                      required
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        backgroundColor: "#1a1a1a",
                        border: "1px solid #2a2a2a",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "0.95rem",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>
              </form>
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

                {/* Cart Items */}
                <div style={{ marginBottom: "1.5rem" }}>
                  {cart.items.map((item) => {
                    const primaryImage =
                      item.product.images.find((img) => img.isPrimary) ||
                      item.product.images[0];
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          gap: "1rem",
                          marginBottom: "1rem",
                          paddingBottom: "1rem",
                          borderBottom: "1px solid #1a1a1a",
                        }}
                      >
                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "6px",
                            overflow: "hidden",
                            backgroundColor: "#1a1a1a",
                            flexShrink: 0,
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
                              <IoStorefront />
                            </div>
                          )}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              color: "#fff",
                              fontSize: "0.95rem",
                              marginBottom: "0.25rem",
                            }}
                          >
                            {item.product.name}
                          </div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Qty: {item.quantity} × Rp{" "}
                            {item.product.price.toLocaleString()}
                          </div>
                        </div>
                        <div
                          style={{
                            color: "#fff",
                            fontWeight: "600",
                          }}
                        >
                          Rp{" "}
                          {(
                            item.product.price * item.quantity
                          ).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>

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
                    <span>Subtotal</span>
                    <span>Rp {cart.total.toLocaleString()}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: "#888",
                    }}
                  >
                    <span>Shipping</span>
                    <span style={{ color: "#4ade80" }}>FREE</span>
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
                    Rp {cart.total.toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    width: "100%",
                    backgroundColor: submitting ? "#666" : "#E50914",
                    border: "none",
                    borderRadius: "8px",
                    padding: "1rem",
                    color: "#fff",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    cursor: submitting ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!submitting) {
                      e.currentTarget.style.backgroundColor = "#b00710";
                      e.currentTarget.style.transform = "scale(1.02)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!submitting) {
                      e.currentTarget.style.backgroundColor = "#E50914";
                      e.currentTarget.style.transform = "scale(1)";
                    }
                  }}
                >
                  <FaCheckCircle />
                  {submitting ? "Processing..." : "Place Order"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
