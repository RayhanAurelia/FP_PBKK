import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import { FaSave, FaArrowLeft } from "react-icons/fa";
import Layout from "@/components/Layout";

export default function EditProductPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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
      return;
    }
    if (id) {
      fetchProduct();
    }
  }, [user, id]);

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

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/products/${id}`);
      const product = response.data;

      setFormData({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        stock: product.stock.toString(),
        category: product.category,
      });

      if (product.images?.[0]?.imageUrl) {
        setImagePreview(product.images[0].imageUrl);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      router.push("/seller/products");
    } finally {
      setLoading(false);
    }
  };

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
      setSubmitting(true);
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
      };

      await api.put(`/products/${id}`, productData);

      // Upload new image if provided
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        
        await api.post(`/upload/products/${id}/image`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      router.push("/seller/products");
    } catch (error: any) {
      console.error("Error updating product:", error);
      setError(error.response?.data?.message || "Failed to update product");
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
          <div style={{ color: "#fff", fontSize: "1.2rem" }}>
            Loading product...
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
              onClick={() => router.push("/seller/products")}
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
                Edit Product
              </h1>
              <p style={{ color: "#888", margin: "0.25rem 0 0 0" }}>
                Update product details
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
                  Upload a new image to replace the current one (JPG, PNG, GIF, WebP - Max 5MB)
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
                    Current Image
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
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1,
                    backgroundColor: submitting ? "#666" : "#E50914",
                    border: "none",
                    borderRadius: "8px",
                    padding: "1rem",
                    color: "#fff",
                    fontSize: "1rem",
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
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!submitting) {
                      e.currentTarget.style.backgroundColor = "#E50914";
                    }
                  }}
                >
                  <FaSave />
                  {submitting ? "Saving..." : "Save Changes"}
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
