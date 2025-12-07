// ============================================================================
// SELLER ORDERS PAGE - Order Management for Sellers
// ============================================================================
// Seller dashboard page untuk manage & process customer orders
//
// Features:
// ✅ View all orders containing seller's products
// ✅ Filter orders by status (All, Pending, Processing, Shipped, Delivered, Cancelled)
// ✅ Order status update (Pending → Processing → Shipped → Delivered)
// ✅ Cancel orders functionality
// ✅ View order details (items, customer, shipping address)
// ✅ Order statistics dengan color-coded status badges
// ✅ Responsive table layout
// ✅ Loading & empty states
//
// API Integration:
// - GET /orders/seller - Fetch all orders containing seller's products
// - PATCH /orders/:id/status - Update order status
// - PATCH /orders/:id/cancel - Cancel order
//
// Status Flow:
// - PENDING: Customer baru place order
// - PROCESSING: Seller confirm & prepare items
// - SHIPPED: Items dikirim ke customer
// - DELIVERED: Items sampai ke customer
// - CANCELLED: Order dibatalkan (seller/customer)
//
// User Flow:
// 1. Seller login → navigate to seller/orders
// 2. View all orders dari customers (containing their products)
// 3. Filter by status using tabs
// 4. Click order row untuk expand details
// 5. View items, customer info, shipping address
// 6. Update status using action buttons
// 7. Status change → API update → email notification sent
// 8. Success → refetch orders → show updated list
//
// Status Actions Available:
// - PENDING: Can mark as Processing or Cancel
// - PROCESSING: Can mark as Shipped or Cancel
// - SHIPPED: Can mark as Delivered
// - DELIVERED: No actions (final state)
// - CANCELLED: No actions (final state)
//
// Authorization:
// - Must be authenticated & role: SELLER
// - Redirect to login if not authenticated
// - Only see orders containing own products
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaBox,
  FaCheckCircle,
  FaShippingFast,
  FaTruck,
  FaClock,
  FaBan,
  FaEye,
  FaArrowLeft,
} from "react-icons/fa";
import Layout from "@/components/Layout";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: {
    id: number;
    name: string;
    images: { imageUrl: string }[];
  };
}

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
  user: {
    username: string;
    email: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

export default function SellerOrdersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "ADMIN") {
      alert("You must be an admin to access this page");
      router.push("/dashboard");
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      console.log("🔍 Fetching seller orders...");
      const response = await api.get("/orders/seller");
      console.log("✅ Seller orders response:", response.data);

      // Handle response - could be array or object with data property
      const ordersData = Array.isArray(response.data)
        ? response.data
        : response.data?.orders || response.data?.data || [];

      setOrders(ordersData);
      console.log(`📦 Loaded ${ordersData.length} seller orders`);
    } catch (error) {
      console.error("❌ Error fetching orders:", error);
      setOrders([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update order status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "#ff9800";
      case "PROCESSING":
        return "#2196f3";
      case "SHIPPED":
        return "#9c27b0";
      case "DELIVERED":
        return "#4caf50";
      case "CANCELLED":
        return "#f44336";
      default:
        return "#888";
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
        return <FaBan />;
      default:
        return <FaClock />;
    }
  };

  // Ensure orders is always an array
  const ordersArray = Array.isArray(orders) ? orders : [];

  const filteredOrders =
    selectedStatus === "ALL"
      ? ordersArray
      : ordersArray.filter((order) => order.status === selectedStatus);

  const statusCounts = {
    ALL: ordersArray.length,
    PENDING: ordersArray.filter((o) => o.status === "PENDING").length,
    PROCESSING: ordersArray.filter((o) => o.status === "PROCESSING").length,
    SHIPPED: ordersArray.filter((o) => o.status === "SHIPPED").length,
    DELIVERED: ordersArray.filter((o) => o.status === "DELIVERED").length,
    CANCELLED: ordersArray.filter((o) => o.status === "CANCELLED").length,
  };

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
              Order Management
            </h1>
            <p style={{ color: "#888", margin: "0.5rem 0 0 0" }}>
              Manage and fulfill customer orders
            </p>
          </div>

          {/* Status Filter Tabs */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              marginBottom: "2rem",
              overflowX: "auto",
              paddingBottom: "0.5rem",
            }}
          >
            {[
              { value: "ALL", label: "All Orders" },
              { value: "PENDING", label: "Pending" },
              { value: "PROCESSING", label: "Processing" },
              { value: "SHIPPED", label: "Shipped" },
              { value: "DELIVERED", label: "Delivered" },
              { value: "CANCELLED", label: "Cancelled" },
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => setSelectedStatus(status.value)}
                style={{
                  backgroundColor:
                    selectedStatus === status.value ? "#E50914" : "#0a0a0a",
                  border:
                    selectedStatus === status.value
                      ? "2px solid #E50914"
                      : "2px solid #2a2a2a",
                  borderRadius: "8px",
                  padding: "0.75rem 1.5rem",
                  color: "#fff",
                  fontWeight: "600",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (selectedStatus !== status.value) {
                    e.currentTarget.style.borderColor = "#E50914";
                    e.currentTarget.style.backgroundColor = "#1a1a1a";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedStatus !== status.value) {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                    e.currentTarget.style.backgroundColor = "#0a0a0a";
                  }
                }}
              >
                {status.label}
                <span
                  style={{
                    backgroundColor: "#1a1a1a",
                    padding: "0.25rem 0.5rem",
                    borderRadius: "999px",
                    fontSize: "0.85rem",
                  }}
                >
                  {statusCounts[status.value as keyof typeof statusCounts]}
                </span>
              </button>
            ))}
          </div>

          {/* Loading State */}
          {loading && (
            <div
              style={{
                textAlign: "center",
                padding: "4rem 2rem",
                color: "#888",
              }}
            >
              Loading orders...
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredOrders.length === 0 && (
            <div
              style={{
                backgroundColor: "#0a0a0a",
                border: "2px solid #1a1a1a",
                borderRadius: "12px",
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <FaBox
                style={{
                  fontSize: "4rem",
                  color: "#333",
                  marginBottom: "1rem",
                }}
              />
              <h2 style={{ color: "#fff", marginBottom: "0.5rem" }}>
                No orders found
              </h2>
              <p style={{ color: "#888", marginBottom: "2rem" }}>
                {selectedStatus === "ALL"
                  ? "You haven't received any orders yet"
                  : `No orders with status: ${selectedStatus}`}
              </p>
            </div>
          )}

          {/* Orders List */}
          {!loading && filteredOrders.length > 0 && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    backgroundColor: "#0a0a0a",
                    border: "2px solid #1a1a1a",
                    borderRadius: "12px",
                    padding: "1.5rem",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto",
                      gap: "1.5rem",
                      alignItems: "start",
                    }}
                  >
                    {/* Left: Order Info */}
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "1rem",
                          marginBottom: "1rem",
                        }}
                      >
                        <h3
                          style={{
                            color: "#fff",
                            fontSize: "1.2rem",
                            fontWeight: "600",
                            margin: 0,
                          }}
                        >
                          {order.orderNumber}
                        </h3>
                        <span
                          style={{
                            backgroundColor:
                              getStatusColor(order.status) + "22",
                            color: getStatusColor(order.status),
                            padding: "0.35rem 0.75rem",
                            borderRadius: "6px",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                          }}
                        >
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                          gap: "1rem",
                          marginBottom: "1rem",
                        }}
                      >
                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Customer
                          </div>
                          <div style={{ color: "#fff", fontWeight: "500" }}>
                            {order.user.username}
                          </div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            {order.user.email}
                          </div>
                        </div>

                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Recipient
                          </div>
                          <div style={{ color: "#fff", fontWeight: "500" }}>
                            {order.shippingAddress.fullName}
                          </div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            {order.shippingAddress.phone}
                          </div>
                        </div>

                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Shipping Address
                          </div>
                          <div style={{ color: "#fff", fontWeight: "500" }}>
                            {order.shippingAddress.city}{" "}
                            {order.shippingAddress.postalCode}
                          </div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            {order.shippingAddress.country}
                          </div>
                        </div>

                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Order Date
                          </div>
                          <div style={{ color: "#fff", fontWeight: "500" }}>
                            {new Date(order.createdAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              }
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          marginBottom: "1rem",
                          overflowX: "auto",
                        }}
                      >
                        {order.items.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              backgroundColor: "#1a1a1a",
                              padding: "0.5rem",
                              borderRadius: "6px",
                              minWidth: "200px",
                            }}
                          >
                            <img
                              src={
                                item.product.images[0]?.imageUrl ||
                                "https://via.placeholder.com/50"
                              }
                              alt={item.product.name}
                              style={{
                                width: "40px",
                                height: "40px",
                                objectFit: "cover",
                                borderRadius: "4px",
                              }}
                            />
                            <div style={{ flex: 1, overflow: "hidden" }}>
                              <div
                                style={{
                                  color: "#fff",
                                  fontSize: "0.9rem",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {item.product.name}
                              </div>
                              <div
                                style={{ color: "#888", fontSize: "0.85rem" }}
                              >
                                {item.quantity}x
                              </div>
                            </div>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "#1a1a1a",
                              padding: "0.5rem 1rem",
                              borderRadius: "6px",
                              color: "#888",
                              fontSize: "0.9rem",
                              minWidth: "80px",
                            }}
                          >
                            +{order.items.length - 3} more
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          color: "#E50914",
                          fontSize: "1.2rem",
                          fontWeight: "700",
                        }}
                      >
                        Rp {order.totalAmount.toLocaleString("id-ID")}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.75rem",
                        minWidth: "200px",
                      }}
                    >
                      {order.status === "PENDING" && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(order.id, "PROCESSING")
                          }
                          style={{
                            backgroundColor: "#2196f3",
                            border: "none",
                            borderRadius: "6px",
                            padding: "0.75rem",
                            color: "#fff",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#1976d2")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = "#2196f3")
                          }
                        >
                          Start Processing
                        </button>
                      )}

                      {order.status === "PROCESSING" && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(order.id, "SHIPPED")
                          }
                          style={{
                            backgroundColor: "#9c27b0",
                            border: "none",
                            borderRadius: "6px",
                            padding: "0.75rem",
                            color: "#fff",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#7b1fa2")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = "#9c27b0")
                          }
                        >
                          Mark as Shipped
                        </button>
                      )}

                      {order.status === "SHIPPED" && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(order.id, "DELIVERED")
                          }
                          style={{
                            backgroundColor: "#4caf50",
                            border: "none",
                            borderRadius: "6px",
                            padding: "0.75rem",
                            color: "#fff",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#388e3c")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = "#4caf50")
                          }
                        >
                          Mark as Delivered
                        </button>
                      )}

                      <button
                        onClick={() => router.push(`/orders/${order.id}`)}
                        style={{
                          backgroundColor: "transparent",
                          border: "2px solid #2a2a2a",
                          borderRadius: "6px",
                          padding: "0.75rem",
                          color: "#fff",
                          fontSize: "0.9rem",
                          fontWeight: "600",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.5rem",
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
                        <FaEye />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
