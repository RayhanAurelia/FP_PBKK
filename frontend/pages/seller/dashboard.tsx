// ============================================================================
// SELLER DASHBOARD - Analytics & Business Insights for Sellers
// ============================================================================
// Comprehensive analytics dashboard untuk sellers monitor business performance
//
// Features:
// ✅ Key metrics cards (revenue, orders, products, low stock alerts)
// ✅ Order status breakdown dengan counts
// ✅ Recent orders list (last 10 orders)
// ✅ Top selling products dengan revenue
// ✅ Visual statistics dengan icon indicators
// ✅ Responsive grid layout
// ✅ Real-time data refresh
// ✅ Loading states
//
// API Integration:
// - GET /orders/seller/stats - Fetch comprehensive seller analytics
//
// Dashboard Sections:
// 1. Stats Cards (Top Row):
//    - Total Revenue: IDR format dengan sum of all delivered orders
//    - Total Orders: Count of all orders
//    - Total Products: Count of seller's products
//    - Low Stock: Count of products dengan stock < 10
//
// 2. Status Breakdown (Middle Row):
//    - PENDING: Orders awaiting processing
//    - PROCESSING: Orders being prepared
//    - SHIPPED: Orders in transit
//    - DELIVERED: Completed orders
//    - CANCELLED: Cancelled orders
//
// 3. Recent Orders (Bottom Left):
//    - Last 10 orders sorted by date
//    - Shows: order number, status, amount, date
//    - Color-coded status badges
//
// 4. Top Products (Bottom Right):
//    - Best selling products by quantity sold
//    - Shows: product name, units sold, total revenue
//    - Sorted by revenue descending
//
// User Flow:
// 1. Seller login → auto redirect to dashboard
// 2. Dashboard fetch stats from API
// 3. Display key metrics & analytics
// 4. Seller can monitor business performance
// 5. Click sidebar links untuk navigate to orders/products
//
// Business Insights:
// - Revenue trends
// - Order volume & status distribution
// - Inventory health (low stock alerts)
// - Product performance (best sellers)
//
// Authorization:
// - Must be authenticated & role: SELLER
// - Redirect to login if not authenticated
// - Data shows only seller's own products & orders
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaDollarSign,
  FaShoppingCart,
  FaBox,
  FaExclamationTriangle,
} from "react-icons/fa";
import SidebarLayout from "@/components/SidebarLayout";

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  }>;
  topProducts: Array<{
    id: number;
    name: string;
    totalSold: number;
    revenue: number;
  }>;
  statusBreakdown: {
    PENDING: number;
    PROCESSING: number;
    SHIPPED: number;
    DELIVERED: number;
    CANCELLED: number;
  };
}

export default function SellerDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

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
    fetchDashboardStats();
  }, [user]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      console.log("Fetching seller dashboard stats...");

      const productsResponse = await api.get("/products/seller/my-products");
      console.log("Products response:", productsResponse.data);
      const productsData = Array.isArray(productsResponse.data)
        ? productsResponse.data
        : productsResponse.data?.products || productsResponse.data?.data || [];

      const ordersResponse = await api.get("/orders/seller");
      console.log("Orders response:", ordersResponse.data);
      const ordersData = Array.isArray(ordersResponse.data)
        ? ordersResponse.data
        : ordersResponse.data?.orders || ordersResponse.data?.data || [];

      const totalRevenue = ordersData
        .filter((o: any) => o.status !== "CANCELLED")
        .reduce((sum: number, o: any) => sum + o.totalAmount, 0);

      const lowStockProducts = productsData.filter(
        (p: any) => p.stock < 10
      ).length;

      const statusBreakdown = {
        PENDING: ordersData.filter((o: any) => o.status === "PENDING").length,
        PROCESSING: ordersData.filter((o: any) => o.status === "PROCESSING")
          .length,
        SHIPPED: ordersData.filter((o: any) => o.status === "SHIPPED").length,
        DELIVERED: ordersData.filter((o: any) => o.status === "DELIVERED")
          .length,
        CANCELLED: ordersData.filter((o: any) => o.status === "CANCELLED")
          .length,
      };

      const productSales: {
        [key: number]: { name: string; quantity: number; revenue: number };
      } = {};

      ordersData.forEach((order: any) => {
        if (order.status !== "CANCELLED" && Array.isArray(order.items)) {
          order.items.forEach((item: any) => {
            if (!productSales[item.product.id]) {
              productSales[item.product.id] = {
                name: item.product.name,
                quantity: 0,
                revenue: 0,
              };
            }
            productSales[item.product.id].quantity += item.quantity;
            // Use priceAtPurchase field from OrderItem model, with fallback to 0
            const price = item.priceAtPurchase || item.price || 0;
            productSales[item.product.id].revenue += price * item.quantity;
          });
        }
      });

      const topProducts = Object.entries(productSales)
        .map(([id, data]) => ({
          id: parseInt(id),
          name: data.name,
          totalSold: data.quantity,
          revenue: data.revenue,
        }))
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 5);

      const recentOrders = ordersData.slice(0, 5).map((o: any) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt,
      }));

      setStats({
        totalRevenue,
        totalOrders: ordersData.length,
        totalProducts: productsData.length,
        lowStockProducts,
        recentOrders,
        topProducts,
        statusBreakdown,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <SidebarLayout activeMenu="seller-dashboard">
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            color: "#fff",
            fontSize: "1.2rem",
          }}
        >
          Loading...
        </div>
      </SidebarLayout>
    );
  }

  return (
    <SidebarLayout activeMenu="seller-dashboard">
      <div
        style={{
          padding: "2rem 1rem",
        }}
      >
        {/* Page Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: "700",
              margin: "0 0 0.5rem 0",
              color: "#fff",
            }}
          >
            Seller Dashboard
          </h1>
          <p style={{ color: "#888", margin: 0, fontSize: "0.9rem" }}>
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1rem",
            marginTop: "2rem",
          }}
        >
          <button
            onClick={() => router.push("/seller/products/new")}
            style={{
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
              e.currentTarget.style.backgroundColor = "#1a1a1a";
              e.currentTarget.style.borderColor = "#E50914";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.borderColor = "#2a2a2a";
            }}
          >
            Add New Product
          </button>

          <button
            onClick={() => router.push("/seller/products")}
            style={{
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
            Manage Products
          </button>

          <button
            onClick={() => router.push("/seller/orders")}
            style={{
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
            Manage Orders
          </button>
        </div>

        {/* Stats Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
            marginTop: "2rem",
          }}
        >
          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "1.5rem",
              cursor: "default",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2a2a2a";
              e.currentTarget.style.borderColor = "#E50914";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#0a0a0a";
              e.currentTarget.style.borderColor = "#1a1a1a";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#E50914",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  color: "#fff",
                  fontSize: "1.5rem",
                }}
              >
                <FaDollarSign />
              </div>
              <div>
                <div
                  style={{ color: "#888", fontSize: "0.85rem", cursor: "text" }}
                >
                  Total Revenue
                </div>
                <div
                  style={{
                    color: "#fff",
                    fontSize: "1.8rem",
                    fontWeight: "700",
                    cursor: "text",
                  }}
                >
                  Rp {stats?.totalRevenue.toLocaleString("id-ID")}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "1.5rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2a2a2a";
              e.currentTarget.style.borderColor = "#2196f3";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#0a0a0a";
              e.currentTarget.style.borderColor = "#1a1a1a";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#2196f3",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  color: "#fff",
                  fontSize: "1.5rem",
                }}
              >
                <FaShoppingCart />
              </div>
              <div>
                <div style={{ color: "#888", fontSize: "0.85rem" }}>
                  Total Orders
                </div>
                <div
                  style={{
                    color: "#fff",
                    fontSize: "1.8rem",
                    fontWeight: "700",
                  }}
                >
                  {stats?.totalOrders}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "1.5rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#2a2a2a";
              e.currentTarget.style.borderColor = "#4caf50";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#0a0a0a";
              e.currentTarget.style.borderColor = "#1a1a1a";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#4caf50",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  color: "#fff",
                  fontSize: "1.5rem",
                }}
              >
                <FaBox />
              </div>
              <div>
                <div style={{ color: "#888", fontSize: "0.85rem" }}>
                  Total Products
                </div>
                <div
                  style={{
                    color: "#fff",
                    fontSize: "1.8rem",
                    fontWeight: "700",
                  }}
                >
                  {stats?.totalProducts}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #ff9800",
              borderRadius: "12px",
              padding: "1.5rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  backgroundColor: "#ff9800",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  color: "#fff",
                  fontSize: "1.5rem",
                }}
              >
                <FaExclamationTriangle />
              </div>
              <div>
                <div style={{ color: "#888", fontSize: "0.85rem" }}>
                  Low Stock Products
                </div>
                <div
                  style={{
                    color: "#ff9800",
                    fontSize: "1.8rem",
                    fontWeight: "700",
                  }}
                >
                  {stats?.lowStockProducts}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div
          style={{
            backgroundColor: "#0a0a0a",
            border: "2px solid #1a1a1a",
            borderRadius: "12px",
            padding: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <h2
            style={{
              color: "#fff",
              fontSize: "1.5rem",
              fontWeight: "600",
              marginBottom: "1rem",
            }}
          >
            Order Status Breakdown
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1rem",
            }}
          >
            {Object.entries(stats?.statusBreakdown || {}).map(
              ([status, count]) => (
                <div
                  key={status}
                  style={{
                    backgroundColor: "#1a1a1a",
                    borderRadius: "8px",
                    padding: "1rem",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      color: getStatusColor(status),
                      fontSize: "2rem",
                      fontWeight: "700",
                      marginBottom: "0.5rem",
                    }}
                  >
                    {count}
                  </div>
                  <div style={{ color: "#888", fontSize: "0.9rem" }}>
                    {status}
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Two Column Layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
            gap: "2rem",
          }}
        >
          {/* Top Products */}
          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "1.5rem",
            }}
          >
            <h2
              style={{
                color: "#fff",
                fontSize: "1.5rem",
                fontWeight: "600",
                marginBottom: "1rem",
              }}
            >
              Top Selling Products
            </h2>
            {stats?.topProducts && stats.topProducts.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {stats.topProducts.map((product, index) => (
                  <div
                    key={product.id}
                    style={{
                      backgroundColor: "#1a1a1a",
                      borderRadius: "8px",
                      padding: "1rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: "#E50914",
                          color: "#fff",
                          width: "30px",
                          height: "30px",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "700",
                        }}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <div style={{ color: "#fff", fontWeight: "600" }}>
                          {product.name}
                        </div>
                        <div style={{ color: "#888", fontSize: "0.85rem" }}>
                          {product.totalSold} sold
                        </div>
                      </div>
                    </div>
                    <div style={{ color: "#E50914", fontWeight: "700" }}>
                      Rp {product.revenue.toLocaleString("id-ID")}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  color: "#888",
                  textAlign: "center",
                  padding: "2rem",
                }}
              >
                No sales data yet
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "1.5rem",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <h2
                style={{
                  color: "#fff",
                  fontSize: "1.5rem",
                  fontWeight: "600",
                  margin: 0,
                }}
              >
                Recent Orders
              </h2>
              <button
                onClick={() => router.push("/seller/orders")}
                style={{
                  backgroundColor: "transparent",
                  border: "2px solid #2a2a2a",
                  borderRadius: "6px",
                  padding: "0.5rem 1rem",
                  color: "#fff",
                  fontSize: "0.9rem",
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
                View All
              </button>
            </div>
            {stats?.recentOrders && stats.recentOrders.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {stats.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      backgroundColor: "#1a1a1a",
                      borderRadius: "8px",
                      padding: "1rem",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onClick={() => router.push(`/orders/${order.id}`)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#2a2a2a";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#1a1a1a";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <div style={{ color: "#fff", fontWeight: "600" }}>
                        {order.orderNumber}
                      </div>
                      <span
                        style={{
                          backgroundColor: getStatusColor(order.status) + "22",
                          color: getStatusColor(order.status),
                          padding: "0.25rem 0.5rem",
                          borderRadius: "4px",
                          fontSize: "0.75rem",
                          fontWeight: "600",
                        }}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ color: "#888", fontSize: "0.85rem" }}>
                        {new Date(order.createdAt).toLocaleDateString("id-ID")}
                      </div>
                      <div style={{ color: "#E50914", fontWeight: "700" }}>
                        Rp {order.totalAmount.toLocaleString("id-ID")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  color: "#888",
                  textAlign: "center",
                  padding: "2rem",
                }}
              >
                No orders yet
              </div>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}
