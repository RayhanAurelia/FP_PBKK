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
  FaTimesCircle,
  FaClock,
  FaBox,
  FaTruck,
  FaCalendar,
} from "react-icons/fa";
import { IoStorefront } from "react-icons/io5";
import Layout from "@/components/Layout";

type OrderItem = {
  id: string;
  quantity: number;
  priceAtPurchase: number;
  product: {
    id: string;
    name: string;
    category: string;
    images: { imageUrl: string; isPrimary: boolean }[];
    seller: {
      id: string;
      username: string;
    };
  };
};

type ShippingAddress = {
  recipientName: string;
  phoneNumber: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
};

type Order = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  user: {
    username: string;
    email: string;
  };
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "PENDING":
      return "#f59e0b";
    case "PROCESSING":
      return "#3b82f6";
    case "SHIPPED":
      return "#8b5cf6";
    case "DELIVERED":
      return "#10b981";
    case "CANCELLED":
      return "#ef4444";
    default:
      return "#6b7280";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "PENDING":
      return <FaClock />;
    case "PROCESSING":
      return <FaBox />;
    case "SHIPPED":
      return <FaTruck />;
    case "DELIVERED":
      return <FaCheckCircle />;
    case "CANCELLED":
      return <FaTimesCircle />;
    default:
      return <FaShoppingBag />;
  }
};

export default function OrderDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (id) {
      fetchOrderDetails();
      // Check if just placed order
      if (router.query.success === "true") {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 5000);
      }
    }
  }, [user, id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      console.error("Error fetching order:", error);
      router.push("/orders");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    try {
      setCancelling(true);
      await api.patch(`/orders/${id}/cancel`);
      fetchOrderDetails();
    } catch (error: any) {
      console.error("Error cancelling order:", error);
      alert(error.response?.data?.message || "Failed to cancel order");
    } finally {
      setCancelling(false);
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
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>
            Loading order...
          </div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return null;
  }

  const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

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
          {/* Success Message */}
          {showSuccess && (
            <div
              style={{
                backgroundColor: "#0a2a0a",
                border: "2px solid #10b981",
                borderRadius: "12px",
                padding: "1.5rem",
                marginBottom: "2rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <FaCheckCircle style={{ color: "#10b981", fontSize: "2rem" }} />
              <div>
                <div
                  style={{
                    color: "#10b981",
                    fontWeight: "700",
                    fontSize: "1.1rem",
                  }}
                >
                  Order Placed Successfully!
                </div>
                <div style={{ color: "#888", marginTop: "0.25rem" }}>
                  Your order #{order.orderNumber} has been confirmed. We'll send
                  you updates.
                </div>
              </div>
            </div>
          )}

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
                onClick={() => router.push("/orders")}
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
                  e.currentTarget.style.borderColor = "#8B6F47";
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
                  }}
                >
                  Order #{order.orderNumber}
                </h1>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    marginTop: "0.5rem",
                  }}
                >
                  <span
                    style={{
                      color: "#888",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <FaCalendar />
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                  <span style={{ color: "#888" }}>•</span>
                  <span style={{ color: "#888" }}>{itemsCount} item(s)</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  backgroundColor: getStatusColor(order.status) + "20",
                  color: getStatusColor(order.status),
                  padding: "0.75rem 1.5rem",
                  borderRadius: "8px",
                  fontWeight: "700",
                  fontSize: "1.1rem",
                }}
              >
                {getStatusIcon(order.status)}
                {order.status}
              </div>

              {order.status === "PENDING" && (
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  style={{
                    backgroundColor: "transparent",
                    border: "2px solid #ef4444",
                    borderRadius: "8px",
                    padding: "0.75rem 1.5rem",
                    color: "#ef4444",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: cancelling ? "not-allowed" : "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!cancelling) {
                      e.currentTarget.style.backgroundColor = "#ef4444";
                      e.currentTarget.style.color = "#fff";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!cancelling) {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.color = "#ef4444";
                    }
                  }}
                >
                  {cancelling ? "Cancelling..." : "Cancel Order"}
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 400px",
              gap: "2rem",
            }}
          >
            {/* Order Items */}
            <div>
              <div
                style={{
                  backgroundColor: "#0a0a0a",
                  border: "2px solid #1a1a1a",
                  borderRadius: "12px",
                  padding: "2rem",
                  marginBottom: "2rem",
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
                  Order Items
                </h2>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.5rem",
                  }}
                >
                  {order.items.map((item) => {
                    const primaryImage =
                      item.product.images?.find((img) => img.isPrimary) ||
                      item.product.images?.[0];

                    return (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          gap: "1.5rem",
                          paddingBottom: "1.5rem",
                          borderBottom: "1px solid #1a1a1a",
                        }}
                      >
                        <div
                          onClick={() =>
                            router.push(`/products/${item.product.id}`)
                          }
                          style={{
                            width: "100px",
                            height: "100px",
                            borderRadius: "8px",
                            overflow: "hidden",
                            backgroundColor: "#1a1a1a",
                            flexShrink: 0,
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

                        <div style={{ flex: 1 }}>
                          <h3
                            onClick={() =>
                              router.push(`/products/${item.product.id}`)
                            }
                            style={{
                              fontSize: "1.1rem",
                              fontWeight: "600",
                              color: "#fff",
                              marginBottom: "0.5rem",
                              cursor: "pointer",
                            }}
                          >
                            {item.product.name}
                          </h3>
                          <div
                            style={{
                              display: "inline-block",
                              backgroundColor: "#1a1a1a",
                              padding: "0.25rem 0.75rem",
                              borderRadius: "6px",
                              fontSize: "0.85rem",
                              color: "#888",
                              marginBottom: "0.5rem",
                            }}
                          >
                            {item.product.category}
                          </div>
                          <div style={{ color: "#888", fontSize: "0.9rem" }}>
                            Sold by: {item.product.seller.username}
                          </div>
                          <div
                            style={{
                              color: "#888",
                              fontSize: "0.9rem",
                              marginTop: "0.5rem",
                            }}
                          >
                            Qty: {item.quantity} × Rp{" "}
                            {item.priceAtPurchase.toLocaleString()}
                          </div>
                        </div>

                        <div
                          style={{
                            color: "#fff",
                            fontSize: "1.25rem",
                            fontWeight: "700",
                          }}
                        >
                          Rp{" "}
                          {(
                            item.priceAtPurchase * item.quantity
                          ).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shipping Address */}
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
                  <FaMapMarkerAlt style={{ color: "#8B6F47" }} />
                  Shipping Address
                </h2>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: "#888",
                        fontSize: "0.85rem",
                        marginBottom: "0.25rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <FaUser />
                      Recipient Name
                    </div>
                    <div style={{ color: "#fff", fontSize: "1rem" }}>
                      {order.shippingAddress.recipientName}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        color: "#888",
                        fontSize: "0.85rem",
                        marginBottom: "0.25rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <FaPhone />
                      Phone Number
                    </div>
                    <div style={{ color: "#fff", fontSize: "1rem" }}>
                      {order.shippingAddress.phoneNumber}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        color: "#888",
                        fontSize: "0.85rem",
                        marginBottom: "0.25rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <FaHome />
                      Full Address
                    </div>
                    <div
                      style={{
                        color: "#fff",
                        fontSize: "1rem",
                        lineHeight: "1.6",
                      }}
                    >
                      {order.shippingAddress.address}
                      <br />
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.province}{" "}
                      {order.shippingAddress.postalCode}
                      <br />
                      {order.shippingAddress.country}
                    </div>
                  </div>
                </div>
              </div>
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
                    <span>Subtotal ({itemsCount} items)</span>
                    <span>Rp {order.totalAmount.toLocaleString()}</span>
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
                  <span style={{ color: "#8B6F47" }}>
                    Rp {order.totalAmount.toLocaleString()}
                  </span>
                </div>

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
                    e.currentTarget.style.borderColor = "#8B6F47";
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
        </div>
      </div>
    </Layout>
  );
}
