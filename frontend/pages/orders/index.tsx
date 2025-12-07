import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaShoppingBag,
  FaCalendar,
  FaClock,
  FaBox,
  FaTruck,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaArrowLeft,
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
    images: { imageUrl: string; isPrimary: boolean }[];
  };
};

type Order = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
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

export default function OrdersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get("/orders");
      setOrders(response.data.orders || response.data || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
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
            Loading orders...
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
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "0 2rem",
          }}
        >
          {/* Header */}
          <div
            style={{
              marginBottom: "2rem",
              paddingBottom: "1.5rem",
              borderBottom: "2px solid #1a1a1a",
            }}
          >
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
              <button
                onClick={() => router.push("/seller/dashboard")}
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
              My Orders
            </h1>
            <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
              {orders.length} order(s) found
            </p>
          </div>

          {/* Empty State */}
          {orders.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "6rem 2rem",
                backgroundColor: "#0a0a0a",
                borderRadius: "12px",
                border: "2px solid #1a1a1a",
              }}
            >
              <FaShoppingBag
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
                No orders yet
              </h2>
              <p style={{ color: "#888", marginBottom: "2rem" }}>
                Start shopping to create your first order
              </p>
              <button
                onClick={() => router.push("/shop")}
                style={{
                  backgroundColor: "#8B6F47",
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
                  e.currentTarget.style.backgroundColor = "#8B6F47";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <IoStorefront />
                Go to Shop
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
              }}
            >
              {orders.map((order) => {
                const itemsCount = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                );

                return (
                  <div
                    key={order.id}
                    style={{
                      backgroundColor: "#0a0a0a",
                      border: "2px solid #1a1a1a",
                      borderRadius: "12px",
                      overflow: "hidden",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {/* Order Header */}
                    <div
                      style={{
                        padding: "1.5rem",
                        backgroundColor: "#1a1a1a",
                        borderBottom: "1px solid #2a2a2a",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "1rem",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "1.25rem",
                            fontWeight: "700",
                            color: "#fff",
                            marginBottom: "0.5rem",
                          }}
                        >
                          Order #{order.orderNumber}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "1rem",
                            fontSize: "0.9rem",
                            color: "#888",
                          }}
                        >
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <FaCalendar />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                          <span>•</span>
                          <span>{itemsCount} item(s)</span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "1rem",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            backgroundColor:
                              getStatusColor(order.status) + "20",
                            color: getStatusColor(order.status),
                            padding: "0.5rem 1rem",
                            borderRadius: "6px",
                            fontWeight: "600",
                          }}
                        >
                          {getStatusIcon(order.status)}
                          {order.status}
                        </div>

                        <button
                          onClick={() => router.push(`/orders/${order.id}`)}
                          style={{
                            backgroundColor: "#8B6F47",
                            border: "none",
                            borderRadius: "8px",
                            padding: "0.5rem 1.5rem",
                            color: "#fff",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#b00710";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#8B6F47";
                          }}
                        >
                          <FaEye />
                          View Details
                        </button>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div style={{ padding: "1.5rem" }}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "1rem",
                        }}
                      >
                        {order.items.slice(0, 3).map((item) => {
                          const primaryImage =
                            item.product.images?.find((img) => img.isPrimary) ||
                            item.product.images?.[0];

                          return (
                            <div
                              key={item.id}
                              style={{
                                display: "flex",
                                gap: "1rem",
                                alignItems: "center",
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
                                    marginBottom: "0.25rem",
                                  }}
                                >
                                  {item.product.name}
                                </div>
                                <div
                                  style={{ color: "#888", fontSize: "0.85rem" }}
                                >
                                  Qty: {item.quantity} × Rp{" "}
                                  {item.priceAtPurchase.toLocaleString()}
                                </div>
                              </div>

                              <div
                                style={{
                                  color: "#fff",
                                  fontWeight: "600",
                                  fontSize: "1.1rem",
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

                        {order.items.length > 3 && (
                          <div
                            style={{
                              color: "#888",
                              fontSize: "0.9rem",
                              textAlign: "center",
                            }}
                          >
                            +{order.items.length - 3} more item(s)
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          marginTop: "1.5rem",
                          paddingTop: "1.5rem",
                          borderTop: "1px solid #1a1a1a",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div style={{ color: "#888", fontSize: "1.1rem" }}>
                          Total Amount
                        </div>
                        <div
                          style={{
                            color: "#8B6F47",
                            fontSize: "1.5rem",
                            fontWeight: "700",
                          }}
                        >
                          Rp {order.totalAmount.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
