import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import {
  FaSave,
  FaArrowLeft,
  FaImage,
  FaTimes,
  FaUpload,
} from "react-icons/fa";
import Layout from "@/components/Layout";

export default function NewProductPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "SPICES",
  });

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "ADMIN") {
      alert("You must be an admin to access this page");
      router.push("/dashboard");
    }
  }, [user]);

  const categories = [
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

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name ||
      !formData.description ||
      !formData.price ||
      !formData.stock
    ) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
      };

      const response = await api.post("/products", productData);

      // Upload image if provided
      if (imageFile && response.data.id) {
        const formData = new FormData();
        formData.append("image", imageFile);

        await api.post(`/upload/products/${response.data.id}/image`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      router.push("/seller/products");
    } catch (error: any) {
      console.error("Error creating product:", error);
      setError(error.response?.data?.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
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
            maxWidth: "800px",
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
            <div>
              <h1
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "700",
                  color: "#fff",
                  margin: 0,
                }}
              >
                Add New Product
              </h1>
              <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
                Fill in product details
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

          {/* Form */}
          <div
            style={{
              backgroundColor: "#0a0a0a",
              border: "2px solid #1a1a1a",
              borderRadius: "12px",
              padding: "2rem",
            }}
          >
            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
              }}
            >
              {/* Product Name */}
              <div>
                <label
                  style={{
                    color: "#fff",
                    marginBottom: "0.5rem",
                    display: "block",
                    fontWeight: "600",
                  }}
                >
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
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

              {/* Description */}
              <div>
                <label
                  style={{
                    color: "#fff",
                    marginBottom: "0.5rem",
                    display: "block",
                    fontWeight: "600",
                  }}
                >
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description"
                  required
                  rows={4}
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

              {/* Category */}
              <div>
                <label
                  style={{
                    color: "#fff",
                    marginBottom: "0.5rem",
                    display: "block",
                    fontWeight: "600",
                  }}
                >
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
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
                    cursor: "pointer",
                  }}
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price & Stock */}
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
                      fontWeight: "600",
                    }}
                  >
                    Price (Rp) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0"
                    required
                    min="0"
                    step="100"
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
                      fontWeight: "600",
                    }}
                  >
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder="0"
                    required
                    min="0"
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

              {/* Image Upload */}
              <div>
                <label
                  style={{
                    color: "#fff",
                    marginBottom: "0.5rem",
                    display: "block",
                    fontWeight: "600",
                  }}
                >
                  Product Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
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
                <div
                  style={{
                    color: "#888",
                    fontSize: "0.85rem",
                    marginTop: "0.5rem",
                  }}
                >
                  Optional: Upload a product image (JPG, PNG, GIF, WebP - Max
                  15MB)
                </div>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div>
                  <label
                    style={{
                      color: "#fff",
                      marginBottom: "0.5rem",
                      display: "block",
                      fontWeight: "600",
                    }}
                  >
                    Image Preview
                  </label>
                  <div
                    style={{
                      width: "200px",
                      height: "200px",
                      borderRadius: "8px",
                      overflow: "hidden",
                      backgroundColor: "#1a1a1a",
                      border: "2px solid #2a2a2a",
                    }}
                  >
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onError={() => setImagePreview("")}
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1,
                    backgroundColor: loading ? "#666" : "#E50914",
                    border: "none",
                    borderRadius: "8px",
                    padding: "1rem",
                    color: "#fff",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: loading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#b00710";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#E50914";
                    }
                  }}
                >
                  <FaSave />
                  {loading ? "Creating..." : "Create Product"}
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/seller/products")}
                  style={{
                    backgroundColor: "transparent",
                    border: "2px solid #2a2a2a",
                    borderRadius: "8px",
                    padding: "1rem 2rem",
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
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
