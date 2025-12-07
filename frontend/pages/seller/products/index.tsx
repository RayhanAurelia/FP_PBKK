import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaBox,
  FaImage,
  FaExclamationTriangle,
  FaArrowLeft,
} from "react-icons/fa";
import { IoStorefront } from "react-icons/io5";
import Layout from "@/components/Layout";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  sku: string;
  images: { id: string; imageUrl: string; isPrimary: boolean }[];
  _count?: {
    orderItems: number;
  };
};

export default function SellerProductsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    // Check if user is admin/seller
    if (user.role !== "ADMIN") {
      alert("You must be an admin to access this page");
      router.push("/dashboard");
      return;
    }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/products/seller/my-products");
      setProducts(response.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      setDeleting(productId);
      await api.delete(`/products/${productId}`);
      setProducts(products.filter((p) => p.id !== productId));
    } catch (error: any) {
      console.error("Error deleting product:", error);
      alert(error.response?.data?.message || "Failed to delete product");
    } finally {
      setDeleting(null);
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
            Loading products...
          </div>
        </div>
      </Layout>
    );
  }

  const lowStockProducts = products.filter((p) => p.stock < 10);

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
                My Products
              </h1>
              <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
                {products.length} product(s) in your store
              </p>
            </div>

            <button
              onClick={() => router.push("/seller/products/new")}
              style={{
                backgroundColor: "#E50914",
                border: "none",
                borderRadius: "8px",
                padding: "0.75rem 1.5rem",
                color: "#fff",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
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
              <FaPlus />
              Add New Product
            </button>
          </div>

          {/* Low Stock Warning */}
          {lowStockProducts.length > 0 && (
            <div
              style={{
                backgroundColor: "#2a1a0a",
                border: "2px solid #f59e0b",
                borderRadius: "12px",
                padding: "1.5rem",
                marginBottom: "2rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <FaExclamationTriangle
                style={{ color: "#f59e0b", fontSize: "2rem" }}
              />
              <div>
                <div
                  style={{
                    color: "#f59e0b",
                    fontWeight: "700",
                    fontSize: "1.1rem",
                  }}
                >
                  Low Stock Alert
                </div>
                <div style={{ color: "#888", marginTop: "0.25rem" }}>
                  {lowStockProducts.length} product(s) have less than 10 units
                  in stock
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          {products.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "6rem 2rem",
                backgroundColor: "#0a0a0a",
                borderRadius: "12px",
                border: "2px solid #1a1a1a",
              }}
            >
              <IoStorefront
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
                No products yet
              </h2>
              <p style={{ color: "#888", marginBottom: "2rem" }}>
                Start selling by adding your first product
              </p>
              <button
                onClick={() => router.push("/seller/products/new")}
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
                <FaPlus />
                Add First Product
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {products.map((product) => {
                const primaryImage =
                  product.images.find((img) => img.isPrimary) ||
                  product.images[0];
                const isLowStock = product.stock < 10;

                return (
                  <div
                    key={product.id}
                    style={{
                      backgroundColor: "#0a0a0a",
                      border: "2px solid #1a1a1a",
                      borderRadius: "12px",
                      overflow: "hidden",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {/* Product Image */}
                    <div
                      style={{
                        width: "100%",
                        height: "200px",
                        position: "relative",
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
                            color: "#4b5563",
                          }}
                        >
                          <FaImage style={{ fontSize: "3rem" }} />
                        </div>
                      )}

                      {/* Low Stock Badge */}
                      {isLowStock && (
                        <div
                          style={{
                            position: "absolute",
                            top: "0.5rem",
                            left: "0.5rem",
                            backgroundColor: "#f59e0b",
                            color: "#000",
                            padding: "0.25rem 0.75rem",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: "700",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <FaExclamationTriangle />
                          Low Stock
                        </div>
                      )}

                      {/* Out of Stock Badge */}
                      {product.stock === 0 && (
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: "rgba(0, 0, 0, 0.8)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            style={{
                              backgroundColor: "#ef4444",
                              color: "#fff",
                              padding: "0.5rem 1rem",
                              borderRadius: "8px",
                              fontSize: "1rem",
                              fontWeight: "700",
                            }}
                          >
                            OUT OF STOCK
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div style={{ padding: "1.5rem" }}>
                      <div
                        style={{
                          display: "inline-block",
                          backgroundColor: "#1a1a1a",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "6px",
                          fontSize: "0.75rem",
                          color: "#888",
                          marginBottom: "0.75rem",
                        }}
                      >
                        {product.category}
                      </div>

                      <h3
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: "600",
                          color: "#fff",
                          marginBottom: "0.5rem",
                        }}
                      >
                        {product.name}
                      </h3>

                      <p
                        style={{
                          color: "#888",
                          fontSize: "0.9rem",
                          marginBottom: "1rem",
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
                          paddingBottom: "1rem",
                          borderBottom: "1px solid #1a1a1a",
                        }}
                      >
                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Price
                          </div>
                          <div
                            style={{
                              color: "#E50914",
                              fontSize: "1.25rem",
                              fontWeight: "700",
                            }}
                          >
                            Rp {product.price.toLocaleString()}
                          </div>
                        </div>

                        <div>
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            Stock
                          </div>
                          <div
                            style={{
                              color:
                                product.stock === 0
                                  ? "#ef4444"
                                  : isLowStock
                                  ? "#f59e0b"
                                  : "#10b981",
                              fontSize: "1.25rem",
                              fontWeight: "700",
                            }}
                          >
                            {product.stock}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "1rem",
                        }}
                      >
                        <div style={{ color: "#888", fontSize: "0.85rem" }}>
                          SKU: {product.sku}
                        </div>
                        {product._count && (
                          <div style={{ color: "#888", fontSize: "0.85rem" }}>
                            <FaBox style={{ marginRight: "0.25rem" }} />
                            {product._count.orderItems} sold
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          onClick={() =>
                            router.push(`/seller/products/edit/${product.id}`)
                          }
                          style={{
                            flex: 1,
                            backgroundColor: "#1a1a1a",
                            border: "2px solid #2a2a2a",
                            borderRadius: "8px",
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
                            e.currentTarget.style.backgroundColor = "#2a2a2a";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "#2a2a2a";
                            e.currentTarget.style.backgroundColor = "#1a1a1a";
                          }}
                        >
                          <FaEdit />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(product.id)}
                          disabled={deleting === product.id}
                          style={{
                            backgroundColor: "transparent",
                            border: "2px solid #ef4444",
                            borderRadius: "8px",
                            padding: "0.75rem",
                            color: "#ef4444",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor:
                              deleting === product.id
                                ? "not-allowed"
                                : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.3s ease",
                          }}
                          onMouseEnter={(e) => {
                            if (deleting !== product.id) {
                              e.currentTarget.style.backgroundColor = "#ef4444";
                              e.currentTarget.style.color = "#fff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (deleting !== product.id) {
                              e.currentTarget.style.backgroundColor =
                                "transparent";
                              e.currentTarget.style.color = "#ef4444";
                            }
                          }}
                        >
                          <FaTrash />
                        </button>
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
