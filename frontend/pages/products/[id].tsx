// ============================================================================
// PRODUCT DETAIL PAGE - Detailed Product View & Add to Cart
// ============================================================================
// Dynamic route page untuk menampilkan detail lengkap sebuah product
//
// Features:
// ✅ Product information display (name, price, description, stock, SKU)
// ✅ Image gallery dengan multiple images (primary + additional)
// ✅ Seller information
// ✅ Quantity selector dengan stock validation
// ✅ Add to cart functionality
// ✅ Stock availability indicator
// ✅ Responsive design dengan grid layout
// ✅ Loading & error states
//
// API Integration:
// - GET /products/:id - Fetch product details
// - POST /cart/items - Add product to cart
//
// URL Structure:
// - /products/[id] - Dynamic route dengan product ID
// - Example: /products/cm3rj4567000108l6a7b8c9d0
//
// User Flow:
// 1. User click product dari shop page
// 2. Router navigasi ke /products/[id]
// 3. Page fetch product data by ID
// 4. Display product details dengan images
// 5. User select quantity (1 - stock limit)
// 6. User click "Add to Cart"
// 7. API POST ke /cart/items
// 8. Success → show toast → redirect to cart
// 9. Error → show error toast
//
// Quantity Controls:
// - Min: 1
// - Max: product.stock
// - Buttons disabled jika limit reached
// - Plus button disabled jika quantity === stock
// - Minus button disabled jika quantity === 1
//
// Image Gallery:
// - Display primary image first
// - Thumbnail navigation untuk switch images
// - Fallback placeholder jika no images
//
// Authorization:
// - Public page (no auth required untuk view)
// - Auth required untuk add to cart
// - Redirect to login jika not authenticated
// ============================================================================

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import Layout from "@/components/Layout";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaStore,
  FaBox,
  FaTag,
  FaCheckCircle,
  FaMinus,
  FaPlus,
} from "react-icons/fa";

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
  createdAt: string;
};

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      console.log("🔍 Fetching product:", id);
      const response = await api.get(`/products/${id}`);
      console.log("✅ Product data:", response.data);
      setProduct(response.data);
    } catch (error) {
      console.error("❌ Failed to fetch product:", error);
      router.push("/shop");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      setAddingToCart(true);
      await api.post("/cart/items", {
        productId: product!.id,
        quantity,
      });

      // Show success message
      alert(`✅ Added ${quantity}x ${product!.name} to cart!`);
    } catch (error: any) {
      console.error("Error adding to cart:", error);
      alert(error.response?.data?.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      SPICES: "#8B6F47",
      HERBS: "#4caf50",
      SAUCES: "#ff9800",
      OILS: "#ffc107",
      SEASONINGS: "#9c27b0",
      FLOUR: "#795548",
      DRIED_GOODS: "#607d8b",
      PASTE: "#ff5722",
      OTHER: "#888",
    };
    return colors[category] || "#888";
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
            paddingTop: "80px",
          }}
        >
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>
            Loading product...
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: "80px",
          }}
        >
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>
            Product not found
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
          {/* Back Button */}
          <button
            onClick={() => router.push("/shop")}
            style={{
              backgroundColor: "transparent",
              border: "2px solid #2a2a2a",
              borderRadius: "8px",
              padding: "0.75rem 1.5rem",
              color: "#fff",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "2rem",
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
            Back to Shop
          </button>

          {/* Product Detail Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              gap: "3rem",
            }}
          >
            {/* Left: Product Images */}
            <div>
              {/* Main Image */}
              <div
                style={{
                  width: "100%",
                  height: "500px",
                  borderRadius: "16px",
                  overflow: "hidden",
                  backgroundColor: "#1a1a1a",
                  border: "2px solid #2a2a2a",
                  marginBottom: "1rem",
                }}
              >
                <img
                  src={
                    product.images[selectedImage]?.imageUrl ||
                    "https://picsum.photos/seed/default/500/500"
                  }
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://picsum.photos/seed/default/500/500";
                  }}
                />
              </div>

              {/* Thumbnail Images */}
              {product.images.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    overflowX: "auto",
                  }}
                >
                  {product.images.map((image, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      style={{
                        minWidth: "100px",
                        height: "100px",
                        borderRadius: "8px",
                        overflow: "hidden",
                        backgroundColor: "#1a1a1a",
                        border:
                          selectedImage === index
                            ? "3px solid #8B6F47"
                            : "2px solid #2a2a2a",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (selectedImage !== index) {
                          e.currentTarget.style.borderColor = "#555";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedImage !== index) {
                          e.currentTarget.style.borderColor = "#2a2a2a";
                        }
                      }}
                    >
                      <img
                        src={image.imageUrl}
                        alt={`${product.name} ${index + 1}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Product Info */}
            <div>
              {/* Category Badge */}
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: getCategoryColor(product.category) + "22",
                  color: getCategoryColor(product.category),
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  fontWeight: "600",
                  marginBottom: "1rem",
                }}
              >
                {product.category.replace(/_/g, " ")}
              </div>

              {/* Product Name */}
              <h1
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "700",
                  color: "#fff",
                  marginBottom: "1rem",
                  lineHeight: "1.2",
                }}
              >
                {product.name}
              </h1>

              {/* Price */}
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: "700",
                  color: "#8B6F47",
                  marginBottom: "1.5rem",
                }}
              >
                Rp {product.price.toLocaleString("id-ID")}
              </div>

              {/* Product Info Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                  gap: "1rem",
                  marginBottom: "2rem",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#0a0a0a",
                    border: "2px solid #1a1a1a",
                    borderRadius: "8px",
                    padding: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#888",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <FaBox />
                    Stock
                  </div>
                  <div
                    style={{
                      color: product.stock > 0 ? "#4caf50" : "#f44336",
                      fontSize: "1.2rem",
                      fontWeight: "600",
                    }}
                  >
                    {product.stock > 0
                      ? `${product.stock} units`
                      : "Out of Stock"}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#0a0a0a",
                    border: "2px solid #1a1a1a",
                    borderRadius: "8px",
                    padding: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#888",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <FaTag />
                    SKU
                  </div>
                  <div
                    style={{
                      color: "#fff",
                      fontSize: "1rem",
                      fontWeight: "600",
                    }}
                  >
                    {product.sku}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#0a0a0a",
                    border: "2px solid #1a1a1a",
                    borderRadius: "8px",
                    padding: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#888",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <FaStore />
                    Seller
                  </div>
                  <div
                    style={{
                      color: "#fff",
                      fontSize: "1rem",
                      fontWeight: "600",
                    }}
                  >
                    {product.seller.username}
                  </div>
                </div>
              </div>

              {/* Description */}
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
                    fontSize: "1.2rem",
                    fontWeight: "600",
                    marginBottom: "1rem",
                  }}
                >
                  Description
                </h2>
                <p
                  style={{
                    color: "#aaa",
                    lineHeight: "1.6",
                    fontSize: "1rem",
                  }}
                >
                  {product.description}
                </p>
              </div>

              {/* Quantity & Add to Cart */}
              <div
                style={{
                  backgroundColor: "#0a0a0a",
                  border: "2px solid #1a1a1a",
                  borderRadius: "12px",
                  padding: "1.5rem",
                }}
              >
                <h3
                  style={{
                    color: "#fff",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    marginBottom: "1rem",
                  }}
                >
                  Select Quantity
                </h3>

                {/* Quantity Controls */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    style={{
                      backgroundColor: "#1a1a1a",
                      border: "2px solid #2a2a2a",
                      borderRadius: "8px",
                      padding: "0.75rem 1rem",
                      color: quantity <= 1 ? "#555" : "#fff",
                      fontSize: "1.2rem",
                      cursor: quantity <= 1 ? "not-allowed" : "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (quantity > 1) {
                        e.currentTarget.style.borderColor = "#8B6F47";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#2a2a2a";
                    }}
                  >
                    <FaMinus />
                  </button>

                  <div
                    style={{
                      flex: 1,
                      textAlign: "center",
                      fontSize: "1.5rem",
                      fontWeight: "700",
                      color: "#fff",
                      backgroundColor: "#1a1a1a",
                      border: "2px solid #2a2a2a",
                      borderRadius: "8px",
                      padding: "0.75rem",
                    }}
                  >
                    {quantity}
                  </div>

                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    disabled={quantity >= product.stock}
                    style={{
                      backgroundColor: "#1a1a1a",
                      border: "2px solid #2a2a2a",
                      borderRadius: "8px",
                      padding: "0.75rem 1rem",
                      color: quantity >= product.stock ? "#555" : "#fff",
                      fontSize: "1.2rem",
                      cursor:
                        quantity >= product.stock ? "not-allowed" : "pointer",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (quantity < product.stock) {
                        e.currentTarget.style.borderColor = "#8B6F47";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#2a2a2a";
                    }}
                  >
                    <FaPlus />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 || addingToCart}
                  style={{
                    width: "100%",
                    backgroundColor:
                      product.stock === 0 || addingToCart ? "#555" : "#8B6F47",
                    border: "none",
                    borderRadius: "8px",
                    padding: "1rem",
                    color: "#fff",
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    cursor:
                      product.stock === 0 || addingToCart
                        ? "not-allowed"
                        : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.75rem",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (product.stock > 0 && !addingToCart) {
                      e.currentTarget.style.backgroundColor = "#b00710";
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 20px rgba(139, 111, 71, 0.4)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (product.stock > 0 && !addingToCart) {
                      e.currentTarget.style.backgroundColor = "#8B6F47";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                >
                  {product.stock === 0 ? (
                    <>
                      <FaBox />
                      Out of Stock
                    </>
                  ) : addingToCart ? (
                    <>
                      <FaCheckCircle />
                      Adding...
                    </>
                  ) : (
                    <>
                      <FaShoppingCart />
                      Add to Cart
                    </>
                  )}
                </button>

                {/* Stock Warning */}
                {product.stock > 0 && product.stock < 10 && (
                  <div
                    style={{
                      marginTop: "1rem",
                      padding: "0.75rem",
                      backgroundColor: "#ff980022",
                      border: "1px solid #ff9800",
                      borderRadius: "6px",
                      color: "#ff9800",
                      fontSize: "0.9rem",
                      textAlign: "center",
                    }}
                  >
                    ⚠️ Only {product.stock} units left in stock!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
