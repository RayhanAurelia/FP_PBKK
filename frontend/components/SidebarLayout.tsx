import React, { useState, ReactNode } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import {
  FaChartLine,
  FaBox,
  FaDollarSign,
  FaShoppingCart,
  FaBars,
  FaEnvelope,
  FaBell,
} from "react-icons/fa";
import {
  MdDashboard,
  MdBook,
  MdSettings,
  MdAdd,
  MdLogout,
} from "react-icons/md";
import { IoRestaurant, IoStorefront } from "react-icons/io5";

interface SidebarLayoutProps {
  children: ReactNode;
  activeMenu?: string;
}

const SidebarLayout = ({ children, activeMenu: initialActiveMenu }: SidebarLayoutProps) => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState(initialActiveMenu || "dashboard");

  const handleMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    if (menuId === "create") {
      router.push("/recipes/new");
    } else if (menuId === "recipes") {
      router.push("/all_recipes");
    } else if (menuId === "shop") {
      router.push("/shop");
    } else if (menuId === "my-recipes") {
      router.push("/my_recipes");
    } else if (menuId === "seller-dashboard") {
      router.push("/seller/dashboard");
    } else if (menuId === "dashboard") {
      router.push("/dashboard");
    } else if (menuId === "settings") {
      router.push("/profile");
    }
  };

  const menuItems = [
    { id: "dashboard", icon: <MdDashboard />, label: "Dashboard" },
    { id: "recipes", icon: <IoRestaurant />, label: "All Recipes" },
    { id: "shop", icon: <IoStorefront />, label: "Shop" },
    { id: "my-recipes", icon: <MdBook />, label: "My Recipes" },
    { id: "create", icon: <MdAdd />, label: "Create Recipe" },
    ...(user?.role === "ADMIN"
      ? [
          {
            id: "seller-dashboard",
            icon: <FaChartLine />,
            label: "Seller Dashboard",
          },
        ]
      : []),
    { id: "settings", icon: <MdSettings />, label: "Settings" },
  ];

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');
          
          * {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          *::-webkit-scrollbar {
            display: none;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: 13px;
          }

          @media (max-width: 768px) {
            .sidebar-container {
              position: fixed !important;
              left: ${sidebarOpen ? "0" : "-200px"} !important;
              z-index: 1000 !important;
            }
            .main-content {
              margin-left: 0 !important;
            }
          }
        `}
      </style>

      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        {/* Sidebar */}
        <div
          className="sidebar-container"
          style={{
            width: sidebarOpen ? "240px" : "60px",
            backgroundColor: "#0a0a0a",
            borderRight: "1px solid #1a1a1a",
            transition: "width 0.3s ease",
            display: "flex",
            flexDirection: "column",
            position: "fixed",
            height: "100vh",
            zIndex: 100,
          }}
        >
          <div
            style={{
              padding: "1rem",
              borderBottom: "1px solid #1a1a1a",
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarOpen ? "space-between" : "center",
            }}
          >
            {sidebarOpen && (
              <button
                onClick={() => router.push("/dashboard")}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: "700",
                    color: "#E50914",
                    fontFamily: "'Bebas Neue', Impact, sans-serif",
                    letterSpacing: "0.05em",
                    margin: 0,
                  }}
                >
                  JajalRecipes
                </h2>
              </button>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                background: "none",
                border: "none",
                color: "#888",
                fontSize: "1rem",
                cursor: "pointer",
                padding: "0.3rem",
                display: "flex",
                alignItems: "center",
                borderRadius: "4px",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#888";
              }}
            >
              <FaBars />
            </button>
          </div>

          <nav style={{ flex: 1, padding: "1rem 0", overflowY: "auto" }}>
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.7rem",
                  padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  backgroundColor:
                    activeMenu === item.id
                      ? "rgba(229, 9, 20, 0.1)"
                      : "transparent",
                  border: "none",
                  borderLeft:
                    activeMenu === item.id
                      ? "3px solid #E50914"
                      : "3px solid transparent",
                  color: activeMenu === item.id ? "#E50914" : "#888",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  fontSize: "0.95rem",
                  fontWeight: activeMenu === item.id ? "600" : "400",
                }}
                onMouseEnter={(e) => {
                  if (activeMenu !== item.id) {
                    e.currentTarget.style.backgroundColor =
                      "rgba(255, 255, 255, 0.05)";
                    e.currentTarget.style.color = "#fff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeMenu !== item.id) {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#888";
                  }
                }}
              >
                <span style={{ fontSize: "1.2rem" }}>{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          <div style={{ padding: "1rem", borderTop: "1px solid #1a1a1a" }}>
            <button
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "0.7rem",
                padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                backgroundColor: "transparent",
                border: "none",
                color: "#888",
                cursor: "pointer",
                fontSize: "0.8rem",
                transition: "all 0.3s ease",
                borderRadius: "4px",
              }}
              onClick={async () => {
                try {
                  await logout();
                } catch (e) {
                  // ignore
                }
                router.push("/login");
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#E50914";
                e.currentTarget.style.backgroundColor = "rgba(229, 9, 20, 0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#888";
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>
                <MdLogout />
              </span>
              {sidebarOpen && <span>Logout</span>}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div
          className="main-content"
          style={{
            flex: 1,
            marginLeft: sidebarOpen ? "240px" : "60px",
            transition: "margin-left 0.3s ease",
            paddingRight: "1rem",
          }}
        >
          {/* Top Header */}
          <div
            style={{
              padding: "0.8rem 1rem",
              borderBottom: "1px solid #1a1a1a",
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <button
              style={{
                background: "none",
                border: "none",
                color: "#888",
                fontSize: "1rem",
                cursor: "pointer",
                position: "relative",
                display: "flex",
                alignItems: "center",
                padding: "0.3rem",
                borderRadius: "50%",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#888";
              }}
            >
              <FaEnvelope />
              <span
                style={{
                  position: "absolute",
                  top: "4px",
                  right: "4px",
                  width: "6px",
                  height: "6px",
                  backgroundColor: "#E50914",
                  borderRadius: "50%",
                }}
              />
            </button>
            <button
              style={{
                background: "none",
                border: "none",
                color: "#888",
                fontSize: "1rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                padding: "0.3rem",
                borderRadius: "50%",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#888";
              }}
            >
              <FaBell />
            </button>
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push("/profile")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                backgroundColor: "#1a1a1a",
                padding: "0.3rem 0.7rem",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.3s ease",
                border: "1px solid transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#222";
                e.currentTarget.style.borderColor = "#E50914";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1a1a1a";
                e.currentTarget.style.borderColor = "transparent";
              }}
            >
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  backgroundColor: "#E50914",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "700",
                  color: "#fff",
                  fontSize: "0.7rem",
                }}
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={`${user?.username ?? "User"} avatar`}
                    style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : user?.username ? (
                  user.username.charAt(0).toUpperCase()
                ) : (
                  ""
                )}
              </div>
              <span style={{ fontWeight: "600", fontSize: "0.75rem" }}>
                {user?.username ?? "Guest"}
              </span>
            </div>
          </div>

          {/* Page Content */}
          <div>{children}</div>
        </div>
      </div>
    </>
  );
};

export default SidebarLayout;
