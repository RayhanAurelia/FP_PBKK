/**
 * ============================================================================
 * RECIPE DETAIL PAGE - Single Recipe View
 * ============================================================================
 *
 * HALAMAN: Recipe Detail / Detail Resep
 * ROUTE: /recipes/[id]
 * DYNAMIC ROUTE dengan recipe ID sebagai parameter
 *
 * DESKRIPSI:
 * Halaman detail lengkap untuk satu resep spesifik. Menampilkan semua
 * informasi resep (ingredients, instructions, images), social features
 * (likes, comments, reviews, favorites), dan recipe statistics.
 * Owner dapat edit atau delete resep mereka.
 *
 * FITUR UTAMA:
 * 1. Recipe Header
 *    - Recipe title (besar, prominent)
 *    - Author info (avatar, username, "Dibuat oleh...")
 *    - Created date (relative time: "2 hari yang lalu")
 *    - Category badge dengan color coding
 *    - Difficulty badge (Easy/Medium/Hard) dengan colors
 *
 * 2. Recipe Image Gallery
 *    - Image carousel untuk multiple images
 *    - Navigation arrows (prev/next)
 *    - Indicator dots untuk image count
 *    - Full-width responsive images
 *    - Zoom on hover (optional)
 *
 * 3. Recipe Quick Info (Icon Cards)
 *    - Cooking Time (IoTimeOutline) - "30 menit"
 *    - Servings (IoPeopleOutline) - "4 porsi"
 *    - Views (IoEyeOutline) - "1.2k views"
 *    - Difficulty (BiDish) - "Medium"
 *    Grid display dengan icons dan labels
 *
 * 4. Social Actions Bar
 *    - Like button (heart) dengan count
 *    - Comment button dengan count
 *    - Save/Bookmark dengan count
 *    - Share button (optional)
 *    Sticky bar yang follow scroll
 *
 * 5. Ingredients Section
 *    - Titled "Bahan-Bahan"
 *    - Checklist format dengan checkboxes
 *    - Each ingredient sebagai list item
 *    - Checkbox untuk mark as prepared
 *    - Print-friendly layout
 *
 * 6. Instructions Section
 *    - Titled "Cara Membuat"
 *    - Numbered steps (1, 2, 3...)
 *    - Detailed description per step
 *    - Optional: step images
 *    - Clear, easy-to-follow format
 *
 * 7. Comments & Reviews Section
 *    - Comments component (nested)
 *    - Add new comment textarea
 *    - Display existing comments dengan:
 *      * User avatar dan username
 *      * Comment text
 *      * Timestamp
 *      * Reply functionality
 *      * Like comment
 *    - Pagination untuk many comments
 *
 * 8. Owner Actions (jika user = owner)
 *    - Edit button → /recipes/edit/:id
 *    - Delete button → show confirmation modal
 *    - Floating action buttons atau in header
 *
 * INTEGRASI API:
 * - GET /recipes/:id - Fetch recipe detail
 *   Response: {
 *     id, title, description, cookingTime, servings, difficulty,
 *     category, viewCount, ingredients[], instructions[],
 *     images[], author: { id, username, avatar },
 *     _count: { likes, comments, favorites }
 *   }
 * - POST /recipes/:id/like - Like/unlike recipe
 * - POST /recipes/:id/comment - Add comment
 * - DELETE /recipes/:id - Delete recipe (owner only)
 * - POST/DELETE /favorites/:id - Save/unsave recipe
 *
 * LIKE FUNCTIONALITY:
 * - Toggle like/unlike dengan single button
 * - Optimistic update (instant UI change)
 * - Sync dengan server response
 * - Update likes count
 * - Heart animation on like
 *
 * FAVORITE/SAVE FUNCTIONALITY:
 * - useFavorite hook untuk state management
 * - Bookmark icon (filled/outline)
 * - Optimistic update
 * - Add/remove from user's favorites
 * - Update favorites count
 *
 * COMMENTS FUNCTIONALITY:
 * - Display all comments untuk recipe
 * - Add new comment dengan textarea
 * - Real-time updates (optional)
 * - Nested replies (thread structure)
 * - Edit/delete own comments
 * - Pagination: load more comments
 *
 * DELETE RECIPE FLOW (Owner only):
 * 1. Click delete button
 * 2. Show DeleteConfirmModal
 * 3. Confirm → DELETE /recipes/:id
 * 4. Success → redirect to /dashboard
 * 5. Show success toast
 *
 * STATE MANAGEMENT:
 * - recipe: Recipe | null - Main recipe data
 * - loading: boolean - Loading state
 * - isLiked: boolean - User liked status
 * - currentImageIndex: number - Image carousel index
 * - comments: Comment[] - Recipe comments
 * - showDeleteModal: boolean - Delete confirmation
 * - ingredientsChecked: boolean[] - Checked ingredients
 *
 * RECIPE DATA STRUCTURE:
 * ```typescript
 * interface Recipe {
 *   id: string
 *   title: string
 *   description: string
 *   cookingTime: number (minutes)
 *   servings: number
 *   difficulty: 'EASY' | 'MEDIUM' | 'HARD'
 *   category: string
 *   viewCount: number
 *   ingredients: { name: string }[]
 *   instructions: { stepNumber: number, description: string }[]
 *   images: { imageUrl: string }[]
 *   author: { id: string, username: string, avatar: string }
 *   _count: { likes: number, comments: number, favorites: number }
 * }
 * ```
 *
 * CATEGORY COLORS:
 * - Breakfast → #fbbf24 (yellow)
 * - Lunch → #3b82f6 (blue)
 * - Dinner → #8b5cf6 (purple)
 * - Dessert → #ec4899 (pink)
 * - Snack → #10b981 (green)
 * - Appetizer → #f97316 (orange)
 * - Default → #6b7280 (gray)
 *
 * DIFFICULTY COLORS:
 * - Easy → #4ade80 (light green)
 * - Medium → #fbbf24 (yellow/orange)
 * - Hard → #f87171 (red)
 *
 * RESPONSIVE DESIGN:
 * - Desktop: Sidebar + wide content area
 * - Tablet: Collapsible sidebar, full-width content
 * - Mobile: Stacked layout, hamburger menu
 * - Images: Responsive sizes dengan aspect ratio preservation
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - Comments - Nested comments component
 * - DeleteConfirmModal - Delete confirmation dialog
 * - useFavorite - Favorite state hook
 * - useAuth - User authentication
 * - useRouter - Navigation dan query params
 *
 * NAVIGASI:
 * - Back button → /dashboard
 * - Edit → /recipes/edit/:id
 * - Author click → /profile/:userId (optional)
 * - Category click → /recipes?category=...
 *
 * VIEW COUNT:
 * - Auto-increment on page load
 * - Track unique views (optional)
 * - Display dengan "k" suffix (1.2k, 3.5k)
 *
 * ACCESSIBILITY:
 * - Semantic HTML (article, section, nav)
 * - Alt text untuk images
 * - ARIA labels untuk icon buttons
 * - Keyboard navigation
 * - Focus visible states
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import Comments from "@/components/Comments";
import {
  IoTimeOutline,
  IoPeopleOutline,
  IoEyeOutline,
  IoRestaurant,
} from "react-icons/io5";
import { BiDish } from "react-icons/bi";
import {
  MdOutlineEdit,
  MdDelete,
  MdDashboard,
  MdBook,
  MdFavorite,
  MdSettings,
  MdLogout,
  MdAdd,
} from "react-icons/md";
import { GiCookingPot, GiNotebook } from "react-icons/gi";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaBookmark,
  FaRegBookmark,
  FaBars,
} from "react-icons/fa";
import useFavorite from "@/hooks/useFavorite";

const getCategoryColor = (category: string) => {
  switch (category?.toLowerCase()) {
    case "breakfast":
      return "#fbbf24";
    case "lunch":
      return "#3b82f6";
    case "dinner":
      return "#8b5cf6";
    case "dessert":
      return "#ec4899";
    case "snack":
      return "#10b981";
    case "appetizer":
      return "#f97316";
    default:
      return "#6b7280";
  }
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty?.toLowerCase()) {
    case "easy":
      return "#4ade80";
    case "medium":
      return "#fbbf24";
    case "hard":
      return "#f87171";
    default:
      return "#9ca3af";
  }
};

interface Recipe {
  id: string;
  title: string;
  description: string;
  cookingTime: number;
  servings: number;
  difficulty: string;
  category: string;
  viewCount: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
    fullName: string;
  };
  ingredients: {
    id: string;
    name: string;
  }[];
  instructions: {
    id: string;
    stepNumber: number;
    description: string;
  }[];
  images: {
    id: string;
    imageUrl: string;
  }[];
  _count: {
    favorites: number;
    reviews: number;
    likes?: number;
  };
}

export default function RecipeDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { user, logout } = useAuth();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [initialFavoriteStatus, setInitialFavoriteStatus] = useState(false);
  const [favoriteStatusLoaded, setFavoriteStatusLoaded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const lastLikeRef = useRef<number | null>(null);

  const scrollToComments = () => {
    const commentsSection = document.getElementById("comments-section");
    if (commentsSection) {
      commentsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Use the same useFavorite hook as dashboard for sync
  const { isSaved, toggleFavorite, saving } = useFavorite({
    recipeId: id as string,
    initialSaved: initialFavoriteStatus,
    initialCount: 0,
    onChange: (saved) => {
      // Dispatch event to sync with dashboard
      try {
        (window as any).dispatchEvent(
          new CustomEvent("recipe:favorited", {
            detail: { recipeId: id, isFavorited: saved },
          })
        );
      } catch (e) {}
    },
  });

  useEffect(() => {
    if (id) {
      fetchRecipe();
      fetchLikeStatus();
      fetchFavoriteStatus();
    }
  }, [id]);

  // Scroll to comments section if hash is present
  useEffect(() => {
    if (router.asPath.includes("#comments-section")) {
      setTimeout(() => {
        scrollToComments();
      }, 500);
    }
  }, [router.asPath]);

  const fetchFavoriteStatus = async () => {
    if (!user) {
      setInitialFavoriteStatus(false);
      setFavoriteStatusLoaded(true);
      return;
    }
    try {
      const res = await api.get(`/recipes/${id}/favorite`);
      const isFavorited = Boolean(res.data?.isFavorited);
      setInitialFavoriteStatus(isFavorited);
      setFavoriteStatusLoaded(true);
    } catch (e) {
      setInitialFavoriteStatus(false);
      setFavoriteStatusLoaded(true);
    }
  };

  // Listen for favorite events from dashboard to sync state
  useEffect(() => {
    const handleFavoriteChange = (e: Event) => {
      const ev = e as CustomEvent<any>;
      const detail = ev.detail || {};
      if (detail.recipeId === id) {
        // Refetch to get updated favorite status
        fetchRecipe();
      }
    };

    try {
      window.addEventListener(
        "recipe:favorited",
        handleFavoriteChange as EventListener
      );
      window.addEventListener(
        "recipe:favorite:changed",
        handleFavoriteChange as EventListener
      );
    } catch (e) {}

    return () => {
      try {
        window.removeEventListener(
          "recipe:favorited",
          handleFavoriteChange as EventListener
        );
        window.removeEventListener(
          "recipe:favorite:changed",
          handleFavoriteChange as EventListener
        );
      } catch (e) {}
    };
  }, [id]);

  const fetchRecipe = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/recipes/${id}`);
      setRecipe(response.data);
      setLikesCount(response.data._count?.likes || 0);
    } catch (error) {
      console.error("Failed to fetch recipe:", error);
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const fetchLikeStatus = async () => {
    if (!user) return;
    try {
      const res = await api.get(`/recipes/${id}/like`);
      setIsLiked(Boolean(res.data?.isLiked));
      if (res.data?.likes != null) setLikesCount(res.data.likes);
    } catch (e) {
      // ignore
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await toggleFavorite();
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const now = Date.now();
      if (lastLikeRef.current && now - lastLikeRef.current < 700) return;
      lastLikeRef.current = now;

      const wasLiked = isLiked;
      const prevCount = likesCount;

      // Optimistic update
      setIsLiked(!wasLiked);
      setLikesCount(wasLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

      try {
        const res = await api.post(`/recipes/${id}/like`);
        const action = res.data?.action;
        const likes =
          typeof res.data?.likes === "number"
            ? res.data.likes
            : res.data?._count?.likes;
        const isNowLiked = action === "added";
        setIsLiked(Boolean(isNowLiked));
        if (typeof likes === "number") setLikesCount(likes);

        // Dispatch event for dashboard sync
        try {
          (window as any).dispatchEvent(
            new CustomEvent("recipe:liked", {
              detail: { recipeId: id, isLiked: isNowLiked, likes },
            })
          );
        } catch (e) {}
      } catch (err: any) {
        if (err?.response?.status === 401) {
          router.push("/login");
          return;
        }
        // Rollback
        setIsLiked(wasLiked);
        setLikesCount(prevCount);
      }
    } catch (err) {
      console.error("Failed to update likes:", err);
    }
  };

  const handleDeleteRecipe = () => {
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setShowDeleteModal(false);
    try {
      await api.delete(`/recipes/${id}`);
      // Dispatch event for dashboard
      try {
        (window as any).dispatchEvent(
          new CustomEvent("recipe:deleted", { detail: { recipeId: id } })
        );
      } catch (e) {}
      router.push("/dashboard");
    } catch (error) {
      alert("Failed to delete recipe");
    }
  };

  const nextImage = () => {
    if (recipe?.images) {
      setCurrentImageIndex((prev) =>
        prev === recipe.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (recipe?.images) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? recipe.images.length - 1 : prev - 1
      );
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    const diff = difficulty.toUpperCase();
    if (diff === "EASY") return { bg: "#4caf50", text: "#fff" };
    if (diff === "MEDIUM") return { bg: "#ff9800", text: "#fff" };
    return { bg: "#8B6F47", text: "#fff" };
  };

  const handleMenuClick = (menuId: string) => {
    setActiveMenu(menuId);
    if (menuId === "dashboard") router.push("/dashboard");
    else if (menuId === "recipes") router.push("/all_recipes");
    else if (menuId === "my-recipes") router.push("/my_recipes");
    else if (menuId === "create") router.push("/recipes/new");
    else if (menuId === "settings") router.push("/profile");
  };

  const menuItems = [
    { id: "dashboard", icon: <MdDashboard />, label: "Dashboard" },
    { id: "recipes", icon: <IoRestaurant />, label: "All Recipes" },
    { id: "my-recipes", icon: <MdBook />, label: "My Recipes" },
    { id: "create", icon: <MdAdd />, label: "Create Recipe" },
    { id: "settings", icon: <MdSettings />, label: "Settings" },
  ];

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000",
        }}
      >
        <div className="spinner" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center", color: "#fff" }}>
          <p style={{ fontSize: "1.5rem" }}>Recipe not found</p>
        </div>
      </div>
    );
  }

  const canEdit = user && user.id === recipe.author.id;
  const difficultyColors = getDifficultyColor(recipe.difficulty);

  return (
    <>
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        title="Hapus Recipe!"
        message={`Kamu menghapus recipe$ {recipe.title} dari daftar recipe kamu, apa kamu yakin?`}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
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
        {/* Sidebar - Exact copy from dashboard */}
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
                    color: "#8B6F47",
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
                      ? "rgba(139, 111, 71, 0.1)"
                      : "transparent",
                  border: "none",
                  borderLeft:
                    activeMenu === item.id
                      ? "3px solid #8B6F47"
                      : "3px solid transparent",
                  color: activeMenu === item.id ? "#8B6F47" : "#888",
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
                e.currentTarget.style.color = "#8B6F47";
                e.currentTarget.style.backgroundColor =
                  "rgba(139, 111, 71, 0.1)";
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
          }}
        >
          {/* Hero Section with Image */}
          {recipe.images && recipe.images.length > 0 && (
            <div
              style={{
                position: "relative",
                height: "500px",
                overflow: "hidden",
                backgroundColor: "#000",
              }}
            >
              <img
                src={recipe.images[currentImageIndex].imageUrl}
                alt={recipe.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "brightness(0.7)",
                }}
              />

              {/* Gradient Overlay */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "60%",
                  background:
                    "linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%)",
                }}
              />

              {/* Image Navigation */}
              {recipe.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(139, 111, 71, 0.9)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(0, 0, 0, 0.5)";
                    }}
                    style={{
                      position: "absolute",
                      left: "2rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      backgroundColor: "rgba(0, 0, 0, 0.5)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                  >
                    ‹
                  </button>
                  <button
                    onClick={nextImage}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(139, 111, 71, 0.9)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "rgba(0, 0, 0, 0.5)";
                    }}
                    style={{
                      position: "absolute",
                      right: "2rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      backgroundColor: "rgba(0, 0, 0, 0.5)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                    }}
                  >
                    ›
                  </button>

                  {/* Image Indicators */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "2rem",
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      gap: "0.5rem",
                    }}
                  >
                    {recipe.images.map((_, index) => (
                      <div
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        style={{
                          width: index === currentImageIndex ? "30px" : "10px",
                          height: "10px",
                          borderRadius: "5px",
                          backgroundColor:
                            index === currentImageIndex ? "#8B6F47" : "#fff",
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Title Overlay */}
              <div
                style={{
                  position: "absolute",
                  bottom: "3rem",
                  left: "4%",
                  right: "4%",
                  zIndex: 10,
                }}
              >
                <h1
                  style={{
                    fontSize: "3rem",
                    fontWeight: "700",
                    color: "#fff",
                    marginBottom: "0.5rem",
                    textShadow: "2px 2px 8px rgba(0, 0, 0, 0.8)",
                  }}
                >
                  {recipe.title}
                </h1>
                <p
                  style={{
                    fontSize: "1.2rem",
                    color: "#e0e0e0",
                    marginBottom: "1rem",
                    textShadow: "1px 1px 4px rgba(0, 0, 0, 0.8)",
                  }}
                >
                  {recipe.description}
                </p>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              padding: "3rem 4%",
            }}
          >
            {/* Meta Info Card */}
            <div
              style={{
                backgroundColor: "#0a0a0a",
                borderRadius: "16px",
                padding: "2rem",
                marginBottom: "2rem",
                border: "2px solid #8B6F47",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "2rem",
                  marginBottom: "2rem",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: "2.5rem",
                      marginBottom: "0.5rem",
                      color: "#8B6F47",
                    }}
                  >
                    <IoTimeOutline />
                  </div>
                  <div style={{ color: "#8B6F47", fontWeight: "600" }}>
                    {recipe.cookingTime} min
                  </div>
                  <div style={{ color: "#999", fontSize: "0.9rem" }}>
                    Cooking Time
                  </div>
                </div>

                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: "2.5rem",
                      marginBottom: "0.5rem",
                      color: "#8B6F47",
                    }}
                  >
                    <IoPeopleOutline />
                  </div>
                  <div style={{ color: "#8B6F47", fontWeight: "600" }}>
                    {recipe.servings} servings
                  </div>
                  <div style={{ color: "#999", fontSize: "0.9rem" }}>
                    Servings
                  </div>
                </div>

                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: "2.5rem",
                      marginBottom: "0.5rem",
                      color: "#8B6F47",
                    }}
                  >
                    <BiDish />
                  </div>
                  <div
                    style={{
                      display: "inline-block",
                      padding: "0.5rem 1rem",
                      borderRadius: "20px",
                      backgroundColor: difficultyColors.bg,
                      color: difficultyColors.text,
                      fontWeight: "600",
                    }}
                  >
                    {recipe.difficulty}
                  </div>
                  <div
                    style={{
                      color: "#999",
                      fontSize: "0.9rem",
                      marginTop: "0.5rem",
                    }}
                  >
                    Difficulty
                  </div>
                </div>

                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: "2.5rem",
                      marginBottom: "0.5rem",
                      color: "#8B6F47",
                    }}
                  >
                    <IoEyeOutline />
                  </div>
                  <div style={{ color: "#8B6F47", fontWeight: "600" }}>
                    {recipe.viewCount} views
                  </div>
                  <div style={{ color: "#999", fontSize: "0.9rem" }}>Views</div>
                </div>
              </div>

              {/* Author & Actions */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "1.5rem",
                  borderTop: "1px solid #1a1a1a",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div style={{ color: "#fff" }}>
                  <span style={{ color: "#999" }}>Created by </span>
                  <span style={{ fontWeight: "600", color: "#8B6F47" }}>
                    {recipe.author.fullName}
                  </span>
                  <span style={{ color: "#666" }}>
                    {" "}
                    @{recipe.author.username}
                  </span>
                </div>

                {/* Action Buttons */}
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  {/* Like Button */}
                  {user && (
                    <button
                      onClick={handleLike}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: isLiked ? "#8B6F47" : "transparent",
                        color: isLiked ? "#fff" : "#888",
                        border: "1px solid " + (isLiked ? "#8B6F47" : "#333"),
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                        if (!isLiked) {
                          e.currentTarget.style.borderColor = "#8B6F47";
                          e.currentTarget.style.color = "#fff";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        if (!isLiked) {
                          e.currentTarget.style.borderColor = "#333";
                          e.currentTarget.style.color = "#888";
                        }
                      }}
                    >
                      {isLiked ? <FaHeart /> : <FaRegHeart />} {likesCount}
                    </button>
                  )}

                  {/* Comment Button */}
                  {user && (
                    <button
                      onClick={scrollToComments}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: "transparent",
                        color: "#888",
                        border: "1px solid #333",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                        e.currentTarget.style.borderColor = "#8B6F47";
                        e.currentTarget.style.color = "#fff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.borderColor = "#333";
                        e.currentTarget.style.color = "#888";
                      }}
                    >
                      <FaRegComment /> {commentsCount}
                    </button>
                  )}

                  {/* Favorite Button - Boolean only, no count */}
                  {user && (
                    <button
                      onClick={handleToggleFavorite}
                      disabled={saving}
                      style={{
                        padding: "0.75rem 1.5rem",
                        backgroundColor: isSaved ? "#8B6F47" : "transparent",
                        color: isSaved ? "#fff" : "#888",
                        border: "1px solid " + (isSaved ? "#8B6F47" : "#333"),
                        borderRadius: "8px",
                        cursor: saving ? "not-allowed" : "pointer",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        opacity: saving ? 0.6 : 1,
                      }}
                      onMouseEnter={(e) => {
                        if (!saving) {
                          e.currentTarget.style.transform = "scale(1.05)";
                          if (!isSaved) {
                            e.currentTarget.style.borderColor = "#8B6F47";
                            e.currentTarget.style.color = "#fff";
                          }
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!saving) {
                          e.currentTarget.style.transform = "scale(1)";
                          if (!isSaved) {
                            e.currentTarget.style.borderColor = "#333";
                            e.currentTarget.style.color = "#888";
                          }
                        }
                      }}
                    >
                      {isSaved ? <FaBookmark /> : <FaRegBookmark />}
                    </button>
                  )}

                  {canEdit && (
                    <>
                      <button
                        onClick={() =>
                          router.push(`/recipes/edit/${recipe.id}`)
                        }
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(139, 111, 71, 0.1)";
                          e.currentTarget.style.borderColor = "#8B6F47";
                          e.currentTarget.style.color = "#8B6F47";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                          e.currentTarget.style.borderColor = "#333";
                          e.currentTarget.style.color = "#888";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                        style={{
                          padding: "0.75rem 1.5rem",
                          backgroundColor: "transparent",
                          color: "#888",
                          border: "1px solid #333",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600",
                          transition: "all 0.3s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <MdOutlineEdit /> Edit
                      </button>
                      <button
                        onClick={handleDeleteRecipe}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#8B6F47";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#831010";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                        style={{
                          padding: "0.75rem 1.5rem",
                          backgroundColor: "#831010",
                          color: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontWeight: "600",
                          transition: "all 0.3s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <MdDelete /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Two Column Layout for Ingredients and Instructions */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "2rem",
              }}
            >
              {/* Ingredients */}
              <div
                style={{
                  backgroundColor: "#0a0a0a",
                  borderRadius: "16px",
                  padding: "2rem",
                  border: "2px solid #8B6F47",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: "700",
                    color: "#fff",
                    marginBottom: "1.5rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <GiCookingPot style={{ color: "#8B6F47" }} /> Ingredients
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {recipe.ingredients.map((ingredient, index) => (
                    <div
                      key={ingredient.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "1rem",
                        backgroundColor: "#000",
                        borderRadius: "8px",
                        border: "1px solid #1a1a1a",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "#8B6F47";
                        e.currentTarget.style.transform = "translateX(5px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "#1a1a1a";
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <span
                        style={{
                          fontWeight: "600",
                          color: "#8B6F47",
                          minWidth: "30px",
                          fontSize: "1.1rem",
                        }}
                      >
                        {index + 1}.
                      </span>
                      <span style={{ color: "#fff", fontSize: "1rem" }}>
                        {ingredient.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div
                style={{
                  backgroundColor: "#0a0a0a",
                  borderRadius: "16px",
                  padding: "2rem",
                  border: "2px solid #8B6F47",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: "700",
                    color: "#fff",
                    marginBottom: "1.5rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <GiNotebook style={{ color: "#8B6F47" }} /> Instructions
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.5rem",
                  }}
                >
                  {recipe.instructions
                    .sort((a, b) => a.stepNumber - b.stepNumber)
                    .map((instruction) => (
                      <div
                        key={instruction.id}
                        style={{
                          padding: "1.5rem",
                          backgroundColor: "#000",
                          borderRadius: "8px",
                          border: "1px solid #1a1a1a",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#8B6F47";
                          e.currentTarget.style.transform = "translateX(5px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#1a1a1a";
                          e.currentTarget.style.transform = "translateX(0)";
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "1rem",
                          }}
                        >
                          <span
                            style={{
                              fontWeight: "700",
                              color: "#8B6F47",
                              fontSize: "1.1rem",
                              minWidth: "30px",
                            }}
                          >
                            {instruction.stepNumber}.
                          </span>
                          <p
                            style={{
                              color: "#e0e0e0",
                              fontSize: "1rem",
                              lineHeight: "1.6",
                              margin: 0,
                              overflowWrap: "anywhere",
                              wordBreak: "break-word",
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {instruction.description}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Comments Section - Full Width Below Ingredients/Instructions */}
            <div style={{ marginTop: "3rem" }}>
              <Comments
                recipeId={recipe.id}
                onCommentCountChange={setCommentsCount}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
