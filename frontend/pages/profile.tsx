/**
 * ============================================================================
 * PROFILE PAGE - User Profile & Settings Management
 * ============================================================================
 *
 * HALAMAN: Profile / Pengaturan Akun
 * ROUTE: /profile
 *
 * DESKRIPSI:
 * Halaman komprehensif untuk manajemen profil pengguna, melihat aktivitas,
 * dan pengaturan akun. Menggunakan sidebar navigation dengan multiple tabs
 * untuk Settings, My Recipes, Reviews, dan Favorites. Mendukung edit profil,
 * upload avatar, change password, dan view/delete user content.
 *
 * FITUR UTAMA:
 * 1. Sidebar Navigation (Desktop) / Hamburger Menu (Mobile)
 *    - Settings - Edit profile dan pengaturan akun
 *    - Dashboard - Link ke dashboard
 *    - Recipes - Link ke browse recipes
 *    - My Recipes - User's created recipes
 *    - My Reviews - User's recipe reviews
 *    - Favorites - User's favorite recipes
 *    - Logout - Sign out dari akun
 *
 * 2. Settings Tab (Profile Management)
 *    - View Mode:
 *      * Display user info (username, email, gender, country, language, timezone)
 *      * Avatar display dengan fallback ke FaUser icon
 *      * "Edit Profile" button
 *      * "Change Password" toggle
 *
 *    - Edit Mode:
 *      * Editable fields: username, gender, country, language, timezone
 *      * Avatar upload dengan preview
 *      * Save/Cancel buttons
 *      * Real-time validation
 *
 *    - Change Password Section:
 *      * Current password input
 *      * New password input (min 8 chars)
 *      * Confirm password input
 *      * Password validation dan matching check
 *
 * 3. My Recipes Tab
 *    - Grid display user's created recipes
 *    - Recipe cards dengan image, title, stats
 *    - Stats: views, reviews count, favorites count
 *    - Click card → navigate to recipe detail
 *    - Empty state jika belum ada resep
 *
 * 4. Reviews Tab
 *    - List semua reviews yang user tulis
 *    - Display: rating (stars), comment, date, recipe title
 *    - Link ke recipe yang di-review
 *    - Delete button untuk hapus review
 *    - Confirmation before delete
 *    - Empty state jika belum ada review
 *
 * 5. Favorites Tab
 *    - Grid display resep yang user favorite
 *    - Recipe cards dengan image, title, stats
 *    - Unfavorite button (heart icon) untuk remove
 *    - Click card → navigate to recipe detail
 *    - Empty state jika belum ada favorites
 *
 * INTEGRASI API:
 * 1. Profile: GET/PUT /users/profile, POST /upload/avatar, PUT /users/change-password
 * 2. Recipes: GET /recipes/my-recipes
 * 3. Reviews: GET /reviews/my-reviews, DELETE /reviews/:id
 * 4. Favorites: GET /favorites, DELETE /favorites/:recipeId
 *
 * RESPONSIVE: Desktop sidebar, Mobile hamburger menu dengan overlay
 * ============================================================================
 */

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import Link from "next/link";
import Toast from "@/components/Toast";
import {
  FaUser,
  FaEnvelope,
  FaCamera,
  FaEdit,
  FaShoppingCart,
} from "react-icons/fa";
import {
  MdDashboard,
  MdBook,
  MdFavorite,
  MdSettings,
  MdAdd,
  MdLogout,
} from "react-icons/md";
import { IoRestaurant, IoStorefront } from "react-icons/io5";
import { FaTimes, FaBars } from "react-icons/fa";
import { useIsMobile } from "@/hooks/useMediaQuery";

interface Recipe {
  id: string;
  title: string;
  description: string;
  cookingTime: number;
  servings: number;
  difficulty: string;
  viewCount: number;
  images: { imageUrl: string }[];
  _count: {
    reviews: number;
    favorites: number;
  };
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  recipe: {
    id: string;
    title: string;
  };
}

interface Favorite {
  id: string;
  recipe: Recipe;
}

export default function Profile() {
  const router = useRouter();
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "recipes" | "reviews" | "favorites"
  >("recipes");
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState("settings");
  const [isEditing, setIsEditing] = useState(false);
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [formData, setFormData] = useState({
    username: "",
    gender: "",
    country: "",
    language: "",
    timezone: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"error" | "success">("error");
  const [showChangePassword, setShowChangePassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [myRecipes, setMyRecipes] = useState<Recipe[]>([]);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [myFavorites, setMyFavorites] = useState<Favorite[]>([]);

  const showToastMessage = (
    message: string,
    type: "error" | "success" = "error"
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    } else if (user) {
      setFormData({
        username: user.username,
        gender: user.gender || "",
        country: user.country || "",
        language: user.language || "",
        timezone: user.timezone || "",
      });
      setAvatarPreview(user.avatar || "");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, activeTab]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  // Handle sidebar on mobile
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      showToastMessage(
        "Username can only contain letters, numbers, and underscores (no spaces allowed)",
        "error"
      );
      return;
    }

    try {
      setSaving(true);

      // Upload avatar if changed
      let avatarUrl = user.avatar;
      if (avatarFile) {
        const formDataUpload = new FormData();
        formDataUpload.append("avatar", avatarFile);

        try {
          const uploadResponse = await api.post(
            "/upload/avatar",
            formDataUpload,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );
          avatarUrl = uploadResponse.data.imageUrl;
        } catch (uploadError) {
          console.error("Failed to upload avatar:", uploadError);
          showToastMessage(
            "Failed to upload avatar. Profile will be updated without new avatar.",
            "error"
          );
        }
      }

      // Update profile
      await api.patch("/auth/profile", {
        username: formData.username,
        gender: formData.gender,
        country: formData.country,
        language: formData.language,
        timezone: formData.timezone,
        avatar: avatarUrl,
      });

      // Refresh user data in context
      await refreshUser();

      setIsEditing(false);
      setAvatarFile(null);
      showToastMessage("Profile updated successfully!", "success");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      showToastMessage(
        error.response?.data?.message || "Failed to update profile",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (!user) return;

    // Reset form data to original user data
    setFormData({
      username: user.username,
      gender: user.gender || "",
      country: user.country || "",
      language: user.language || "",
      timezone: user.timezone || "",
    });
    setAvatarPreview(user.avatar || "");
    setAvatarFile(null);
    setIsEditing(false);
  };

  const handleChangePassword = async () => {
    // Validate passwords
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      showToastMessage("Please fill in all password fields", "error");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      showToastMessage("New password must be at least 8 characters", "error");
      return;
    }

    if (!/[A-Z]/.test(passwordData.newPassword)) {
      showToastMessage(
        "New password must contain at least one uppercase letter",
        "error"
      );
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(passwordData.newPassword)) {
      showToastMessage(
        "New password must contain at least one special character",
        "error"
      );
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToastMessage("New passwords do not match", "error");
      return;
    }

    try {
      setSaving(true);
      await api.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      showToastMessage("Password changed successfully!", "success");
      setShowChangePassword(false);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      console.error("Failed to change password:", error);
      showToastMessage(
        error.response?.data?.message || "Failed to change password",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "recipes") {
        const response = await api.get("/recipes", {
          params: { authorId: user?.id },
        });
        setMyRecipes(response.data.data || []);
      } else if (activeTab === "reviews") {
        const response = await api.get("/reviews/my-reviews");
        setMyReviews(response.data || []);
      } else if (activeTab === "favorites") {
        const response = await api.get("/favorites");
        setMyFavorites(response.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          backgroundColor: "#000",
        }}
      >
        <div style={{ color: "#888" }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const menuItems = [
    {
      id: "dashboard",
      icon: <MdDashboard />,
      label: "Dashboard",
      path: "/dashboard",
    },
    {
      id: "recipes",
      icon: <IoRestaurant />,
      label: "All Recipes",
      path: "/all_recipes",
    },
    {
      id: "my-recipes",
      icon: <MdBook />,
      label: "My Recipes",
      path: "/my_recipes",
    },
    {
      id: "create",
      icon: <MdAdd />,
      label: "Create Recipe",
      path: "/recipes/new",
    },
    {
      id: "settings",
      icon: <MdSettings />,
      label: "Settings",
      path: "/profile",
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
      }}
    >
      <div
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          height: "100vh",
          width: isMobile
            ? sidebarOpen
              ? "100%"
              : "0"
            : sidebarOpen
            ? "240px"
            : "60px",
          backgroundColor: "#0a0a0a",
          borderRight: "1px solid #1a1a1a",
          display: "flex",
          flexDirection: "column",
          transition: "all 0.3s ease",
          zIndex: 1000,
          overflow: "hidden",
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

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "1rem 0", overflowY: "auto" }}>
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "transparent",
              border: "none",
              borderLeft: "3px solid transparent",
              color: "#888",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#888";
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <MdDashboard />
            </span>
            {sidebarOpen && <span>Dashboard</span>}
          </button>

          <button
            onClick={() => router.push("/all_recipes")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "transparent",
              border: "none",
              borderLeft: "3px solid transparent",
              color: "#888",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#888";
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <IoRestaurant />
            </span>
            {sidebarOpen && <span>All Recipes</span>}
          </button>

          <button
            onClick={() => router.push("/shop")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "transparent",
              border: "none",
              borderLeft: "3px solid transparent",
              color: "#888",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#888";
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <IoStorefront />
            </span>
            {sidebarOpen && <span>Shop</span>}
          </button>

          <button
            onClick={() => router.push("/my_recipes")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "transparent",
              border: "none",
              borderLeft: "3px solid transparent",
              color: "#888",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <MdBook />
            </span>
            {sidebarOpen && <span>My Recipes</span>}
          </button>

          <button
            onClick={() => router.push("/recipes/new")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "transparent",
              border: "none",
              borderLeft: "3px solid transparent",
              color: "#888",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                "rgba(255, 255, 255, 0.05)";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#888";
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <MdAdd />
            </span>
            {sidebarOpen && <span>Create Recipe</span>}
          </button>

          {user?.role === "ADMIN" && (
            <button
              onClick={() => router.push("/seller/dashboard")}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "0.7rem",
                padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                backgroundColor: "transparent",
                border: "none",
                borderLeft: "3px solid transparent",
                color: "#888",
                cursor: "pointer",
                transition: "all 0.3s ease",
                fontSize: "0.95rem",
                fontWeight: "400",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#888";
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>
                <FaShoppingCart />
              </span>
              {sidebarOpen && <span>Seller Dashboard</span>}
            </button>
          )}

          <button
            onClick={() => router.push("/profile")}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: sidebarOpen ? "0.7rem 1rem" : "0.7rem 0",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              backgroundColor: "rgba(229, 9, 20, 0.1)",
              border: "none",
              borderLeft: "3px solid #E50914",
              color: "#E50914",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "400",
            }}
          >
            <span style={{ fontSize: "1.2rem" }}>
              <MdSettings />
            </span>
            {sidebarOpen && <span>Settings</span>}
          </button>
        </nav>

        {/* Logout Section */}
        <div style={{ padding: "1rem", borderTop: "1px solid #1a1a1a" }}>
          <button
            onClick={handleLogout}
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
      {/* Mobile Menu Button */}
      {isMobile && !sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          style={{
            position: "fixed",
            top: "1rem",
            left: "1rem",
            zIndex: 999,
            backgroundColor: "#E50914",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            padding: "0.75rem",
            cursor: "pointer",
            fontSize: "1.2rem",
            boxShadow: "0 4px 12px rgba(229, 9, 20, 0.4)",
          }}
        >
          <FaBars />
        </button>
      )}
      {/* Main Content */}
      <div
        style={{
          flex: 1,
          marginLeft: sidebarOpen ? "240px" : "60px",
          transition: "margin-left 0.3s ease",
          minHeight: "100vh",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto", width: "100%" }}>
          {/* Top Header */}
          <div
            style={{
              padding: "2rem 3rem",
              borderBottom: "1px solid #1a1a1a",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              backgroundColor: "#000",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "2rem",
                  fontWeight: "700",
                  margin: 0,
                  marginBottom: "0.25rem",
                }}
              >
                Profile Settings
              </h1>
              <p style={{ color: "#888", margin: 0, fontSize: "0.95rem" }}>
                Manage your account settings
              </p>
            </div>
          </div>

          {/* Profile Content */}
          <div style={{ padding: "3rem", maxWidth: "1200px" }}>
            {/* Profile Header Card */}
            <div
              style={{
                backgroundColor: "#0a0a0a",
                borderRadius: "16px",
                padding: "2rem",
                marginBottom: "2rem",
                border: "1px solid #1a1a1a",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "2rem" }}
              >
                <div style={{ position: "relative" }}>
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar"
                      style={{
                        width: "120px",
                        height: "120px",
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "120px",
                        height: "120px",
                        borderRadius: "50%",
                        backgroundColor: "#E50914",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "3rem",
                        fontWeight: "700",
                        color: "#fff",
                      }}
                    >
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    disabled={!isEditing}
                    style={{ display: "none" }}
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    style={{
                      position: "absolute",
                      bottom: "0",
                      right: "0",
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "#4285f4",
                      border: "3px solid #0a0a0a",
                      color: "#fff",
                      cursor: isEditing ? "pointer" : "not-allowed",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.9rem",
                      opacity: isEditing ? 1 : 0.5,
                    }}
                  >
                    <FaCamera />
                  </label>
                </div>
                <div style={{ flex: 1 }}>
                  <h2
                    style={{
                      fontSize: "1.8rem",
                      fontWeight: "700",
                      margin: 0,
                      marginBottom: "0.5rem",
                    }}
                  >
                    {user.username}
                  </h2>
                  <p style={{ color: "#888", margin: 0 }}>{user.email}</p>
                </div>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{
                      backgroundColor: "#4285f4",
                      color: "#fff",
                      border: "none",
                      padding: "0.75rem 2rem",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      transition: "background-color 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#3367d6";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#4285f4";
                    }}
                  >
                    <FaEdit /> Edit
                  </button>
                ) : null}
              </div>
            </div>

            {/* Profile Form */}
            <div
              style={{
                backgroundColor: "#0a0a0a",
                borderRadius: "16px",
                padding: "2.5rem",
                border: "1px solid #1a1a1a",
              }}
            >
              {/* Username Field */}
              <div style={{ marginBottom: "2rem" }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      color: "#fff",
                    }}
                  >
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={isEditing ? formData.username : user.username}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Your username"
                    pattern="[a-zA-Z0-9_]+"
                    title="Username can only contain letters, numbers, and underscores"
                    style={{
                      width: "100%",
                      padding: "1rem",
                      fontSize: "1rem",
                      backgroundColor: isEditing ? "#1a1a1a" : "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#fff",
                      outline: "none",
                      cursor: isEditing ? "text" : "not-allowed",
                    }}
                  />
                </div>
              </div>

              {/* Other Fields Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "2rem",
                  marginBottom: "2rem",
                }}
              >
                {/* Gender */}
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      color: "#fff",
                    }}
                  >
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{
                      width: "100%",
                      padding: "1rem",
                      paddingRight: "3rem",
                      fontSize: "1rem",
                      backgroundColor: isEditing ? "#1a1a1a" : "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: formData.gender ? "#ffffff" : "#888",
                      outline: "none",
                      cursor: isEditing ? "pointer" : "not-allowed",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                    }}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Country */}
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      color: "#fff",
                    }}
                  >
                    Country
                  </label>
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{
                      width: "100%",
                      padding: "1rem",
                      paddingRight: "3rem",
                      fontSize: "1rem",
                      backgroundColor: isEditing ? "#1a1a1a" : "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: formData.country ? "#ffffff" : "#888",
                      outline: "none",
                      cursor: isEditing ? "pointer" : "not-allowed",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                    }}
                  >
                    <option value="">Select Country</option>
                    <option value="indonesia">Indonesia</option>
                    <option value="usa">United States</option>
                    <option value="singapore">Singapore</option>
                    <option value="malaysia">Malaysia</option>
                  </select>
                </div>

                {/* Language */}
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      color: "#fff",
                    }}
                  >
                    Language
                  </label>
                  <select
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{
                      width: "100%",
                      padding: "1rem",
                      paddingRight: "3rem",
                      fontSize: "1rem",
                      backgroundColor: isEditing ? "#1a1a1a" : "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: formData.language ? "#ffffff" : "#888",
                      outline: "none",
                      cursor: isEditing ? "pointer" : "not-allowed",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                    }}
                  >
                    <option value="">Select Language</option>
                    <option value="english">English</option>
                    <option value="indonesian">Bahasa Indonesia</option>
                  </select>
                </div>

                {/* Time Zone */}
                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                      fontWeight: "600",
                      color: "#fff",
                    }}
                  >
                    Time Zone
                  </label>
                  <select
                    name="timezone"
                    value={formData.timezone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    style={{
                      width: "100%",
                      padding: "1rem",
                      paddingRight: "3rem",
                      fontSize: "1rem",
                      backgroundColor: isEditing ? "#1a1a1a" : "#0a0a0a",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: formData.timezone ? "#ffffff" : "#888",
                      outline: "none",
                      cursor: isEditing ? "pointer" : "not-allowed",
                      appearance: "none",
                      WebkitAppearance: "none",
                      MozAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23888888' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 1rem center",
                    }}
                  >
                    <option value="">Select Time Zone</option>
                    <option value="gmt+7">GMT+7 (Jakarta)</option>
                    <option value="gmt+8">GMT+8 (Singapore)</option>
                    <option value="gmt+9">GMT+9 (Tokyo)</option>
                  </select>
                </div>
              </div>

              {/* My Email Address Section */}
              <div style={{ marginTop: "2.5rem" }}>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    marginBottom: "1.5rem",
                    color: "#fff",
                  }}
                >
                  Email Address
                </h3>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "1.25rem",
                    backgroundColor: "#1a1a1a",
                    borderRadius: "8px",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "8px",
                      backgroundColor: "#4285f4",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontSize: "1.2rem",
                    }}
                  >
                    <FaEnvelope />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: "600", marginBottom: "0.25rem" }}>
                      {user.email}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "#888" }}>
                      {user.createdAt
                        ? `Added ${new Date(user.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}`
                        : "Primary email"}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowChangePassword(true)}
                  style={{
                    color: "#E50914",
                    backgroundColor: "transparent",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.95rem",
                    fontWeight: "600",
                    padding: "0.5rem 0",
                    transition: "opacity 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  Change Password
                </button>
              </div>

              {/* Save Button */}
              {isEditing && (
                <div
                  style={{
                    marginTop: "2rem",
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "1rem",
                  }}
                >
                  <button
                    onClick={handleCancelEdit}
                    disabled={saving}
                    style={{
                      padding: "0.75rem 2rem",
                      fontSize: "1rem",
                      fontWeight: "600",
                      backgroundColor: "transparent",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      color: "#888",
                      cursor: saving ? "not-allowed" : "pointer",
                      transition: "all 0.3s ease",
                      opacity: saving ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (!saving) {
                        e.currentTarget.style.borderColor = "#666";
                        e.currentTarget.style.color = "#ffffff";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!saving) {
                        e.currentTarget.style.borderColor = "#333";
                        e.currentTarget.style.color = "#888";
                      }
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    style={{
                      padding: "0.75rem 2rem",
                      fontSize: "1rem",
                      fontWeight: "600",
                      backgroundColor: "#E50914",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      cursor: saving ? "not-allowed" : "pointer",
                      transition: "background-color 0.3s ease",
                      opacity: saving ? 0.7 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (!saving) {
                        e.currentTarget.style.backgroundColor = "#b8070f";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!saving) {
                        e.currentTarget.style.backgroundColor = "#E50914";
                      }
                    }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Change Password Modal */}
        {showChangePassword && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
            onClick={() => setShowChangePassword(false)}
          >
            <div
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "16px",
                padding: "2.5rem",
                maxWidth: "500px",
                width: "90%",
                position: "relative",
                border: "1px solid #2a2a2a",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowChangePassword(false)}
                style={{
                  position: "absolute",
                  top: "1rem",
                  right: "1rem",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "0.5rem",
                  color: "#888",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "#888";
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: "700",
                  marginBottom: "0.5rem",
                  color: "#fff",
                }}
              >
                Change Password
              </h2>
              <p
                style={{
                  color: "#888",
                  marginBottom: "2rem",
                  fontSize: "0.95rem",
                }}
              >
                Enter your current password and choose a new one
              </p>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                    fontWeight: "500",
                    color: "#fff",
                  }}
                >
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #2a2a2a",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "1rem",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#E50914";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                    fontWeight: "500",
                    color: "#fff",
                  }}
                >
                  New Password
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #2a2a2a",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "1rem",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#E50914";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                  }}
                />
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "#666",
                    marginTop: "0.5rem",
                  }}
                >
                  Must be at least 8 characters with uppercase and special
                  character
                </p>
              </div>

              <div style={{ marginBottom: "2rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                    fontWeight: "500",
                    color: "#fff",
                  }}
                >
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #2a2a2a",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "1rem",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#E50914";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={() => {
                    setShowChangePassword(false);
                    setPasswordData({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                  }}
                  disabled={saving}
                  style={{
                    padding: "0.75rem 1.5rem",
                    fontSize: "1rem",
                    fontWeight: "600",
                    backgroundColor: "transparent",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    color: "#888",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.5 : 1,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  disabled={saving}
                  style={{
                    padding: "0.75rem 1.5rem",
                    fontSize: "1rem",
                    fontWeight: "600",
                    backgroundColor: "#E50914",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving ? "Changing..." : "Change Password"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification Modal */}
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
