// ============================================================================
// SHOP PAGE - Product Browsing & Shopping
// ============================================================================
// Halaman utama untuk browse dan beli produk bumbu masakan
//
// Fitur:
// ✅ Product listing dengan pagination
// ✅ Search by name/description
// ✅ Filter by category, price range, stock availability
// ✅ Sort by price, date, name
// ✅ Add to cart
// ✅ Responsive grid layout
// ✅ Navigate ke product detail page
//
// Components:
// - Sidebar: Navigation menu
// - Search bar: Real-time search
// - Filters: Category, price, stock, sort
// - Product grid: Card-based layout
// - Cart indicator: Show item count
//
// API Integration:
// - GET /products - Fetch products dengan query params
// - POST /cart/items - Add product to cart
//
// State Management:
// - products: Array of product items
// - filters: Search & filter criteria
// - loading: Loading state
// - currentPage: Pagination
//
// User Flow:
// 1. User browse products
// 2. Apply filters/search
// 3. Click card → Navigate to detail page
// 4. Click "Add to Cart" → Add item to cart
// 5. Navigate to cart for checkout
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaShoppingCart,
  FaSearch,
  FaFilter,
  FaTimes,
  FaBars,
  FaHeart,
  FaRegHeart,
  FaChartLine,
} from "react-icons/fa";
import {
  MdDashboard,
  MdBook,
  MdSettings,
  MdAdd,
  MdLogout,
} from "react-icons/md";
import { IoRestaurant, IoStorefront } from "react-icons/io5";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  sku: string;
  images: { imageUrl: string; isPrimary: boolean }[];
  seller: {
    id: string;
    username: string;
  };
};

type FilterState = {
  category: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  search: string;
};

export default function Shop() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [activeMenu, setActiveMenu] = useState("shop");
  const [cartCount, setCartCount] = useState(0);
  const [sortBy, setSortBy] = useState("newest");
  const [filters, setFilters] = useState<FilterState>({
    category: "all",
    minPrice: "",
    maxPrice: "",
    inStock: false,
    search: "",
  });

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: MdDashboard },
    { id: "recipes", label: "All Recipes", icon: IoRestaurant },
    { id: "shop", label: "Shop", icon: IoStorefront },
    { id: "my_recipes", label: "My Recipes", icon: MdBook },
    { id: "create", label: "Create Recipe", icon: MdAdd },
    ...(user?.role === "ADMIN"
      ? [
          {
            id: "seller-dashboard",
            label: "Seller Dashboard",
            icon: FaChartLine,
          },
        ]
      : []),
    { id: "settings", label: "Settings", icon: MdSettings },
  ];

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "SPICES", label: "Spices" },
    { value: "HERBS", label: "Herbs" },
    { value: "SAUCES", label: "Sauces" },
    { value: "OILS", label: "Oils" },
    { value: "SEASONINGS", label: "Seasonings" },
    { value: "FLOUR", label: "Flour" },
    { value: "DRIED_GOODS", label: "Dried Goods" },
    { value: "PASTE", label: "Paste" },
    { value: "OTHER", label: "Other" },
  ];

  useEffect(() => {
    fetchProducts();
    fetchCartCount();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [products, filters, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      console.log("🛒 Fetching products...");
      const response = await api.get("/products");
      console.log("📦 Products response:", response.data);

      // Handle different response structures
      const data =
        response.data?.products || response.data?.data || response.data || [];
      console.log("✅ Products data:", data);

      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("❌ Failed to fetch products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCartCount = async () => {
    try {
      const response = await api.get("/cart");
      const cart = response.data?.data || response.data;
      setCartCount(cart?.items?.length || 0);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...products];

    // Search filter
    if (filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.description.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (filters.category !== "all") {
      filtered = filtered.filter(
        (product) => product.category === filters.category
      );
    }

    // Price filter
    if (filters.minPrice) {
      filtered = filtered.filter(
        (product) => product.price >= parseFloat(filters.minPrice)
      );
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(
        (product) => product.price <= parseFloat(filters.maxPrice)
      );
    }

    // In stock filter
    if (filters.inStock) {
      filtered = filtered.filter((product) => product.stock > 0);
    }

    // Sorting
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
      default:
        // Already sorted by newest from backend
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleAddToCart = async (productId: string) => {
    try {
      await api.post("/cart/items", { productId, quantity: 1 });
      fetchCartCount();
      // Show success toast (you can add toast notification)
      alert("Product added to cart!");
    } catch (error) {
      console.error("Failed to add to cart:", error);
      alert("Failed to add to cart");
    }
  };

  const handleMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    if (menuId === "dashboard") {
      router.push("/dashboard");
    } else if (menuId === "recipes") {
      router.push("/all_recipes");
    } else if (menuId === "shop") {
      router.push("/shop");
    } else if (menuId === "my_recipes") {
      router.push("/my_recipes");
    } else if (menuId === "create") {
      router.push("/recipes/new");
    } else if (menuId === "settings") {
      router.push("/profile");
    } else if (menuId === "seller-dashboard") {
      router.push("/seller/dashboard");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const clearFilters = () => {
    setFilters({
      category: "all",
      minPrice: "",
      maxPrice: "",
      inStock: false,
      search: "",
    });
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          backgroundColor: "#000",
          color: "#fff",
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
      }}
    >
      {/* Sidebar */}
      <div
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
        {/* Logo */}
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
                  fontWeight: "200",
                  color: "#E50914",
                  fontFamily: "'Bebas Neue', Impact, sans-serif",
                  letterSpacing: "0.05em",
                  margin: 0,
                }}
              >
                JAJALRECIPES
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
            }}
          >
            <FaBars />
          </button>
        </div>

        {/* Menu Items */}
        <nav style={{ flex: 1, padding: "1rem 0", overflowY: "auto" }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item.id)}
              className="sidebar-menu-item"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "0.7rem",
                padding: sidebarOpen ? "0.75rem 1rem" : "0.75rem",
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
                fontSize: "0.95rem",
                cursor: "pointer",
                transition: "all 0.3s ease",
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
              <item.icon style={{ fontSize: "1.2rem", flexShrink: 0 }} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="sidebar-logout-btn"
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: "0.7rem",
            padding: sidebarOpen ? "0.75rem 1rem" : "0.75rem",
            justifyContent: sidebarOpen ? "flex-start" : "center",
            backgroundColor: "transparent",
            border: "none",
            borderTop: "1px solid #1a1a1a",
            color: "#888",
            fontSize: "0.95rem",
            cursor: "pointer",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
            e.currentTarget.style.color = "#fff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
            e.currentTarget.style.color = "#888";
          }}
        >
          <MdLogout style={{ fontSize: "1.2rem", flexShrink: 0 }} />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>

      {/* Main Content */}
      <div
        style={{
          flex: 1,
          marginLeft: sidebarOpen ? "240px" : "60px",
          transition: "margin-left 0.3s ease",
        }}
      >
        {/* Header */}
        <div
          style={{
            backgroundColor: "#0a0a0a",
            borderBottom: "1px solid #1a1a1a",
            padding: "1.5rem 2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 50,
          }}
        >
          <div>
            <h1 style={{ fontSize: "2rem", fontWeight: "700", margin: 0 }}>
              Shop
            </h1>
            <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
              Browse and buy cooking ingredients
            </p>
          </div>

          {/* Cart Icon */}
          <button
            onClick={() => router.push("/cart")}
            style={{
              position: "relative",
              background: "#1a1a1a",
              border: "2px solid #2a2a2a",
              borderRadius: "12px",
              padding: "0.75rem 1rem",
              color: "#fff",
              fontSize: "1.2rem",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            <FaShoppingCart />
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-8px",
                  backgroundColor: "#E50914",
                  color: "#fff",
                  borderRadius: "50%",
                  width: "24px",
                  height: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: "600",
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Search and Filters Bar */}
        <div
          style={{
            backgroundColor: "#0a0a0a",
            padding: "1.5rem 2rem",
            borderBottom: "1px solid #1a1a1a",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "1rem",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {/* Search Bar */}
            <div style={{ flex: 1, minWidth: "250px", position: "relative" }}>
              <FaSearch
                style={{
                  position: "absolute",
                  left: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#888",
                }}
              />
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "0.75rem 0.75rem 0.75rem 3rem",
                  backgroundColor: "#1a1a1a",
                  border: "1px solid #2a2a2a",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              />
            </div>

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem 1.5rem",
                backgroundColor: showFilters ? "#E50914" : "#1a1a1a",
                border: "1px solid #2a2a2a",
                borderRadius: "8px",
                color: "#fff",
                fontSize: "0.9rem",
                cursor: "pointer",
                fontWeight: "500",
              }}
            >
              <FaFilter />
              Filters
            </button>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: "0.75rem 1rem",
                paddingRight: "3rem",
                backgroundColor: "#1a1a1a",
                border: "1px solid #333",
                borderRadius: "8px",
                color: "#fff",
                fontSize: "0.9rem",
                outline: "none",
                cursor: "pointer",
                appearance: "none",
                WebkitAppearance: "none",
                MozAppearance: "none",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 1rem center",
              }}
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A-Z</option>
            </select>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div
              style={{
                marginTop: "1.5rem",
                padding: "1.5rem",
                backgroundColor: "#1a1a1a",
                borderRadius: "12px",
                border: "1px solid #2a2a2a",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "1.5rem",
                }}
              >
                {/* Category Filter */}
                <div>
                  <label
                    style={{
                      display: "block",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({ ...filters, category: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      paddingRight: "3rem",
                      backgroundColor: "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.9rem",
                      outline: "none",
                      cursor: "pointer",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                    }}
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label
                    style={{
                      display: "block",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    Min Price
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={filters.minPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, minPrice: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.9rem",
                      outline: "none",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    Max Price
                  </label>
                  <input
                    type="number"
                    placeholder="1000000"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, maxPrice: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "0.9rem",
                      outline: "none",
                    }}
                  />
                </div>

                {/* In Stock Checkbox */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      cursor: "pointer",
                      marginTop: "1.75rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.inStock}
                      onChange={(e) =>
                        setFilters({ ...filters, inStock: e.target.checked })
                      }
                      style={{
                        width: "18px",
                        height: "18px",
                        cursor: "pointer",
                      }}
                    />
                    <span style={{ color: "#fff", fontSize: "0.9rem" }}>
                      In Stock Only
                    </span>
                  </label>
                </div>
              </div>

              {/* Clear Filters Button */}
              <button
                onClick={clearFilters}
                style={{
                  marginTop: "1rem",
                  padding: "0.5rem 1rem",
                  backgroundColor: "#000",
                  border: "none",
                  borderRadius: "6px",
                  color: "#fff",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>

        {/* Products Grid */}
        <div style={{ padding: "2rem" }}>
          {filteredProducts.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "4rem 2rem",
                color: "#888",
              }}
            >
              <IoStorefront
                style={{ fontSize: "4rem", marginBottom: "1rem" }}
              />
              <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
                No products found
              </h3>
              <p>Try adjusting your filters or search query</p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {filteredProducts.map((product) => {
                const primaryImage =
                  product.images.find((img) => img.isPrimary) ||
                  product.images[0];
                return (
                  <div
                    key={product.id}
                    style={{
                      backgroundColor: "#0a0a0a",
                      borderRadius: "12px",
                      overflow: "hidden",
                      border: "2px solid #1a1a1a",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.borderColor = "#E50914";
                      e.currentTarget.style.boxShadow =
                        "0 12px 24px rgba(229, 9, 20, 0.25)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.borderColor = "#1a1a1a";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    {/* Product Image */}
                    <div
                      onClick={() => router.push(`/products/${product.id}`)}
                      style={{
                        width: "100%",
                        height: "200px",
                        position: "relative",
                        overflow: "hidden",
                        backgroundColor: "#1a1a1a",
                      }}
                    >
                      {primaryImage ? (
                        <img
                          src={primaryImage.imageUrl}
                          alt={product.name}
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
                            color: "#634b4bff",
                          }}
                        >
                          <IoStorefront style={{ fontSize: "3rem" }} />
                        </div>
                      )}

                      {/* Stock Badge */}
                      {product.stock === 0 && (
                        <div
                          style={{
                            position: "absolute",
                            top: "0.75rem",
                            right: "0.75rem",
                            backgroundColor: "#ef4444",
                            color: "#fff",
                            padding: "0.375rem 0.75rem",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                          }}
                        >
                          Out of Stock
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div style={{ padding: "1.25rem" }}>
                      <h3
                        onClick={() => router.push(`/products/${product.id}`)}
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: "600",
                          marginBottom: "0.5rem",
                          color: "#fff",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {product.name}
                      </h3>

                      <p
                        style={{
                          color: "#888",
                          fontSize: "0.85rem",
                          marginBottom: "0.75rem",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                        }}
                      >
                        {product.description}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "1rem",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: "1.5rem",
                              fontWeight: "700",
                              color: "#E50914",
                            }}
                          >
                            Rp {product.price.toLocaleString()}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#666" }}>
                            Stock: {product.stock}
                          </div>
                        </div>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        disabled={product.stock === 0}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          backgroundColor:
                            product.stock === 0 ? "#333" : "#E50914",
                          border: "none",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "0.9rem",
                          fontWeight: "600",
                          cursor:
                            product.stock === 0 ? "not-allowed" : "pointer",
                          transition: "all 0.3s ease",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <FaShoppingCart />
                        {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
