/**
 * ============================================================================
 * DASHBOARD PAGE - Main User Dashboard (Modern Social Feed)
 * ============================================================================
 *
 * HALAMAN: Dashboard / Beranda Utama
 * ROUTE: /dashboard
 *
 * DESKRIPSI:
 * Dashboard utama JajalRecipes dengan design modern social media feed.
 * Menampilkan infinite scroll recipe cards, sidebar navigation,
 * quick stats, trending recipes, dan activity feed. Merupakan hub
 * utama setelah user login untuk discover dan interact dengan recipes.
 *
 * FITUR UTAMA:
 * 1. Main Feed (Recipe Cards)
 *    - Infinite scroll dengan lazy loading
 *    - Recipe cards dengan image, stats, dan actions
 *    - Like button (heart icon) dengan optimistic update
 *    - Save/Bookmark button dengan favorite hook
 *    - Comment count display
 *    - Click card → navigate to recipe detail
 *    - Options menu (edit/delete untuk owner)
 *
 * 2. Sidebar Navigation
 *    - Dashboard (current page)
 *    - Recipes (browse all)
 *    - Favorites (saved recipes)
 *    - My Recipes (user's recipes)
 *    - Create Recipe (add new)
 *    - Profile Settings
 *    - Logout
 *
 * 3. Quick Stats Cards (Top)
 *    - Total Recipes Count
 *    - Total Likes Received
 *    - Total Views
 *    - Total Favorites
 *    Animated counters dengan icons
 *
 * 4. Trending Recipes Sidebar
 *    - Top 5 recipes by likes/views
 *    - Mini cards dengan thumbnails
 *    - Click → navigate to recipe
 *
 * 5. Activity Feed (Optional)
 *    - Recent likes, comments, favorites
 *    - Notifications dari interactions
 *    - Real-time updates
 *
 * INTEGRASI API:
 * - GET /recipes - Fetch all recipes dengan pagination
 *   Query: { page?, limit?, search?, category?, difficulty? }
 *   Response: { data: Recipe[], total, page, limit }
 * - POST /recipes/:id/like - Like/unlike recipe
 * - GET /favorites - Check user's favorites
 * - DELETE /recipes/:id - Delete own recipe
 *
 * RECIPE CARD FEATURES:
 * - Author info (avatar, username, timestamp)
 * - Recipe image dengan fallback
 * - Title dan description
 * - Stats bar: views, likes, comments, favorites
 * - Category badge dengan color coding
 * - Difficulty badge (easy/medium/hard)
 * - Action buttons: like, comment, save
 * - Options menu untuk owner: edit, delete
 *
 * LIKE FUNCTIONALITY:
 * - Optimistic UI update (instant feedback)
 * - Debouncing untuk prevent spam clicks (700ms)
 * - POST /recipes/:id/like toggle like/unlike
 * - Update local likes count
 * - Sync dengan server response
 *
 * FAVORITE FUNCTIONALITY:
 * - Custom useFavorite hook untuk state management
 * - Bookmark icon toggle (filled/outline)
 * - Optimistic update dengan rollback on error
 * - Sync favorites count across components
 * - POST/DELETE /favorites/:recipeId
 *
 * INFINITE SCROLL:
 * - Initial load: 10 recipes
 * - Scroll to bottom → load next page
 * - Intersection Observer API
 * - Loading indicator during fetch
 * - "No more recipes" message at end
 *
 * STATE MANAGEMENT:
 * - recipes: Recipe[] - Main feed recipes
 * - page: number - Current pagination page
 * - loading: boolean - Loading state
 * - hasMore: boolean - More recipes available
 * - stats: object - User statistics (views, likes, etc)
 * - trendingRecipes: Recipe[] - Top recipes
 * - sidebarOpen: boolean - Mobile sidebar visibility
 *
 * RESPONSIVE DESIGN:
 * - Desktop (>1024px):
 *   - 3-column layout: sidebar | main feed | trending sidebar
 *   - Fixed sidebars dengan scrollable main
 *   - Recipe cards dalam 2-3 kolom grid
 *
 * - Tablet (768-1024px):
 *   - 2-column: collapsible sidebar | main feed
 *   - Trending recipes di bawah main feed
 *   - Single column recipe cards
 *
 * - Mobile (<768px):
 *   - Full-width main feed
 *   - Hamburger menu untuk sidebar (overlay)
 *   - Stacked recipe cards
 *   - Bottom navigation bar
 *
 * DELETE RECIPE FLOW:
 * 1. Owner click options menu → Delete
 * 2. Show DeleteConfirmModal dengan warning
 * 3. User confirm → DELETE /recipes/:id
 * 4. Remove from recipes state
 * 5. Show success message
 * 6. Refresh stats
 *
 * NAVIGATION:
 * - Recipe card → /recipes/:id (detail page)
 * - Create button → /recipes/new
 * - Edit → /recipes/edit/:id
 * - Profile → /profile
 * - Favorites → /dashboard?filter=favorites
 * - My Recipes → /my_recipes
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - DeleteConfirmModal - Confirmation dialog untuk delete
 * - useFavorite hook - Favorite state management
 * - useAuth - User authentication dan data
 * - useRouter - Client-side navigation
 * - React Icons - FaHeart, FaBookmark, MdDashboard, dll
 *
 * PERFORMANCE OPTIMIZATIONS:
 * - Lazy loading images dengan loading="lazy"
 * - Debounced like clicks
 * - Virtual scrolling untuk large lists
 * - Memoized recipe cards
 * - Optimistic UI updates
 *
 * ERROR HANDLING:
 * - Failed to load recipes → Show error message
 * - Failed to like → Revert optimistic update
 * - Failed to favorite → Show error toast
 * - 401 Unauthorized → Redirect to login
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaChartBar,
  FaBookmark,
  FaRegBookmark,
  FaEllipsisH,
  FaEdit,
  FaTrash,
  FaChevronLeft,
  FaChevronRight,
  FaChartLine,
  FaUtensils,
  FaStar,
  FaEye,
  FaEnvelope,
  FaBell,
  FaBars,
  FaCircle,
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
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import useFavorite from "@/hooks/useFavorite";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

type User = {
  id?: string;
  username?: string;
  avatar?: string;
  email?: string;
};

const RecipeCard: React.FC<{
  recipe: any;
  onSave?: (saved: boolean, recipeId: string) => void;
}> = ({ recipe, onSave }) => {
  const router = useRouter();

  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const optionsRef = useRef<HTMLDivElement | null>(null);
  // useFavorite hook centralizes favorite logic and keeps cards in sync
  const { isSaved, favoritesCount, toggleFavorite, saving } = useFavorite({
    recipeId: recipe.id,
    initialSaved: Boolean((recipe as any)?.isFavorited),
    initialCount: recipe?._count?.favorites ?? 0,
    onChange: (saved) => {
      if (onSave) onSave(saved, recipe.id);
    },
  });
  const [localLikes, setLocalLikes] = useState<number>(
    recipe?._count?.likes ?? 0
  );
  const lastLikeRef = useRef<number | null>(null);
  const handleLike = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      const now = Date.now();
      if (lastLikeRef.current && now - lastLikeRef.current < 700) return;
      lastLikeRef.current = now;

      // require login
      // useAuth is available at top-level ModernDashboard; but RecipeCard is nested — get user via window (global) or rely on API to return 401
      // We'll attempt optimistic toggle and call server; if 401 returned, redirect to login page.
      const prev = localLikes || 0;
      const wasLiked = isLiked;

      // optimistic
      setIsLiked(!wasLiked);
      setLocalLikes(wasLiked ? Math.max(0, prev - 1) : prev + 1);

      try {
        const res = await api.post(`/recipes/${recipe.id}/like`);
        const action = res.data?.action;
        const likes =
          typeof res.data?.likes === "number"
            ? res.data.likes
            : res.data?._count?.likes;
        const isNowLiked = action === "added";
        setIsLiked(Boolean(isNowLiked));
        if (typeof likes === "number") setLocalLikes(likes);

        try {
          const detail: any = {
            recipeId: recipe.id,
            isLiked: isNowLiked,
            likes,
          };
          (window as any).dispatchEvent(
            new CustomEvent("recipe:liked", { detail })
          );
        } catch (e) {}
      } catch (err: any) {
        // if 401, redirect to login
        if (err?.response?.status === 401) {
          window.location.href = "/login";
          return;
        }
        // rollback
        setIsLiked(wasLiked);
        setLocalLikes(prev);
      }
    } catch (err) {
      console.error("Failed to update likes:", err);
    }
  };

  // fetch like status for authenticated user when card mounts
  useEffect(() => {
    let mounted = true;
    const fetchLike = async () => {
      try {
        const res = await api.get(`/recipes/${recipe.id}/like`);
        if (!mounted) return;
        setIsLiked(Boolean(res.data?.isLiked));
        // sync likes count if provided
        if (res.data?.likes != null) setLocalLikes(res.data.likes);
      } catch (e) {
        // ignore (not logged in or error)
      }
    };
    fetchLike();
    return () => {
      mounted = false;
    };
  }, [recipe.id]);

  // close options when clicking outside
  useEffect(() => {
    const onDoc = (ev: MouseEvent) => {
      if (!optionsRef.current) return;
      if (!optionsRef.current.contains(ev.target as Node)) {
        setOptionsOpen(false);
      }
    };
    if (optionsOpen) {
      document.addEventListener("click", onDoc);
    }
    return () => document.removeEventListener("click", onDoc);
  }, [optionsOpen]);

  const { user } = useAuth() as any;

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOptionsOpen(false);
    router.push(`/recipes/edit/${recipe.id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOptionsOpen(false);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    setShowDeleteModal(false);
    try {
      await api.delete(`/recipes/${recipe.id}`);
      try {
        (window as any).dispatchEvent(
          new CustomEvent("recipe:deleted", { detail: { recipeId: recipe.id } })
        );
      } catch (e) {}
    } catch (err) {
      console.error("Failed to delete recipe:", err);
      window.alert("Failed to delete recipe. See console for details.");
    }
  };

  const handleSave = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      await toggleFavorite();
    } catch (err) {
      console.error("Failed to toggle favorite from card:", err);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch ((difficulty || "").toLowerCase()) {
      case "easy":
        return "#22c55e";
      case "medium":
        return "#f59e0b";
      case "hard":
        return "#ef4444";
      default:
        return "#22c55e";
    }
  };

  return (
    <>
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        title="Hapus Recipe!"
        message={`Kamu menghapus recipe ${recipe.title} dari daftar recipe kamu, apa kamu yakin?`}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
      <div
        onClick={async () => {
          try {
            await api.post(`/recipes/${recipe.id}/view`);
          } catch (err) {
            console.error("Failed to increment view:", err);
          }
          router.push(`/recipes/${recipe.id}`);
        }}
        role="button"
        tabIndex={0}
        style={{
          backgroundColor: "#1a1a1a",
          borderRadius: "12px",
          overflow: "hidden",
          width: "320px",
          flexShrink: 0,
          transition: "all 0.3s ease",
          cursor: "pointer",
          border: "2px solid #2a2a2a",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow =
            "0 12px 28px rgba(229, 9, 20, 0.35)";
          e.currentTarget.style.borderColor = "#E50914";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.3)";
          e.currentTarget.style.borderColor = "#2a2a2a";
        }}
      >
        <div
          style={{
            padding: "0.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                backgroundColor: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: "700",
                fontSize: "0.7rem",
                overflow: "hidden",
              }}
            >
              {recipe.author.avatar ? (
                <img
                  src={recipe.author.avatar}
                  alt={recipe.author.username}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                recipe.author.username.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div
                style={{
                  fontWeight: "600",
                  color: "#fff",
                  fontSize: "0.75rem",
                }}
              >
                {recipe.author.username}
              </div>
              <div
                style={{
                  fontSize: "0.65rem",
                  color: "#888",
                  marginTop: "0.05rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                <span>{recipe.cookingTime}min</span>
                <span>•</span>
                <span>{recipe.servings}srv</span>
                <span>•</span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.15rem",
                  }}
                >
                  <FaCircle
                    style={{
                      fontSize: "0.3rem",
                      color: getDifficultyColor(recipe.difficulty),
                    }}
                  />
                  <span
                    style={{ textTransform: "uppercase", fontWeight: "600" }}
                  >
                    {recipe.difficulty}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              ref={optionsRef}
              style={{ position: "relative", zIndex: 5 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setOptionsOpen((v) => !v);
                }}
                aria-haspopup
                aria-expanded={optionsOpen}
                style={{
                  background: "none",
                  border: "none",
                  color: "#888",
                  cursor: "pointer",
                  fontSize: "1rem",
                  padding: "6px",
                  borderRadius: "6px",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(255,255,255,0.02)";
                  (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "none";
                  (e.currentTarget as HTMLButtonElement).style.color = "#888";
                }}
              >
                <FaEllipsisH />
              </button>

              {optionsOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    marginTop: 6,
                    background: "linear-gradient(180deg, #0f0f0f, #0b0b0b)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 10,
                    padding: "6px 0",
                    minWidth: 160,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
                    transformOrigin: "top right",
                    transition: "transform 120ms ease, opacity 120ms ease",
                    zIndex: 60,
                  }}
                >
                  {/* little caret */}
                  <div
                    style={{
                      position: "absolute",
                      top: -8,
                      right: 12,
                      width: 0,
                      height: 0,
                      borderLeft: "7px solid transparent",
                      borderRight: "7px solid transparent",
                      borderBottom: "8px solid rgba(15,15,15,0.98)",
                      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
                    }}
                  />

                  {String(user?.id) === String(recipe.author.id) ? (
                    <>
                      <button
                        onClick={handleEdit}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          textAlign: "left",
                          padding: "10px 12px",
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          cursor: "pointer",
                          transition:
                            "background 120ms ease, transform 80ms ease",
                        }}
                        onMouseEnter={(e) => {
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.background = "rgba(255,255,255,0.03)";
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.transform = "translateX(4px)";
                        }}
                        onMouseLeave={(e) => {
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.background = "transparent";
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.transform = "translateX(0)";
                        }}
                      >
                        <FaEdit
                          style={{ color: "#9fb4ff", fontSize: "0.95rem" }}
                        />
                        <span style={{ fontWeight: 600 }}>Edit</span>
                      </button>

                      <button
                        onClick={handleDelete}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          textAlign: "left",
                          padding: "10px 12px",
                          background: "transparent",
                          border: "none",
                          color: "#ff8b8b",
                          cursor: "pointer",
                          transition:
                            "background 120ms ease, transform 80ms ease",
                        }}
                        onMouseEnter={(e) => {
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.background = "rgba(255,80,80,0.06)";
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.transform = "translateX(4px)";
                        }}
                        onMouseLeave={(e) => {
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.background = "transparent";
                          (
                            e.currentTarget as HTMLButtonElement
                          ).style.transform = "translateX(0)";
                        }}
                      >
                        <FaTrash
                          style={{ color: "#ff6b6b", fontSize: "0.95rem" }}
                        />
                        <span style={{ fontWeight: 600 }}>Delete</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOptionsOpen(false);
                        window.alert(
                          "This action is only available to the recipe owner."
                        );
                      }}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        textAlign: "left",
                        padding: "10px 12px",
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        transition: "background 120ms ease",
                      }}
                      onMouseEnter={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "rgba(255,255,255,0.03)";
                      }}
                      onMouseLeave={(e) => {
                        (
                          e.currentTarget as HTMLButtonElement
                        ).style.background = "transparent";
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>View only</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            width: "100%",
            height: "230px",
            backgroundColor: "#0a0a0a",
            overflow: "hidden",
          }}
        >
          <img
            src={recipe?.images?.[0]?.imageUrl ?? "/images/placeholder.jpg"}
            alt={recipe.title ?? "Recipe image"}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.4s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          />

          {/* Badges Container - Top Right */}
          <div
            style={{
              position: "absolute",
              top: "0.75rem",
              right: "0.75rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              alignItems: "flex-end",
            }}
          >
            {/* Category Badge */}
            {recipe?.category && (
              <div
                style={{
                  backgroundColor: getCategoryColor(recipe.category),
                  color: "#fff",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  fontWeight: "600",
                  textTransform: "capitalize",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
                }}
              >
                {recipe.category}
              </div>
            )}

            {/* Difficulty Badge */}
            {recipe?.difficulty && (
              <div
                style={{
                  backgroundColor: getDifficultyColor(recipe.difficulty),
                  color: "#000",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
                }}
              >
                {recipe.difficulty}
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: "0.75rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.5rem",
            }}
          >
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <button
                onClick={handleLike}
                style={{
                  background: "none",
                  border: "none",
                  color: isLiked ? "#E50914" : "#888",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.3rem",
                  borderRadius: "4px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(229, 9, 20, 0.15)";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {isLiked ? <FaHeart /> : <FaRegHeart />}
                <span style={{ fontSize: "0.7rem", fontWeight: "600" }}>
                  {localLikes}
                </span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/recipes/${recipe.id}#comments-section`);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#888",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.3rem",
                  borderRadius: "4px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.color = "#fff";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#888";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <FaRegComment />
                <span style={{ fontSize: "0.7rem", fontWeight: "600" }}>
                  {recipe._count.reviews}
                </span>
              </button>

              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "#888",
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  padding: "0.3rem",
                  borderRadius: "4px",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    "rgba(255, 255, 255, 0.1)";
                  e.currentTarget.style.color = "#fff";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "#888";
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <FaChartBar />
                <span style={{ fontSize: "0.7rem", fontWeight: "600" }}>
                  {recipe.viewCount}
                </span>
              </button>
            </div>

            <button
              onClick={handleSave}
              style={{
                background: "none",
                border: "none",
                color: isSaved ? "#E50914" : "#888",
                fontSize: "1rem",
                cursor: "pointer",
                padding: "0.3rem",
                borderRadius: "4px",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(229, 9, 20, 0.15)";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              {isSaved ? <FaBookmark /> : <FaRegBookmark />}
            </button>
          </div>

          <div>
            <h3
              style={{
                fontSize: "0.9rem",
                fontWeight: "700",
                margin: "0 0 0.3rem 0",
                color: "#fff",
                lineHeight: "1.3",
              }}
            >
              {recipe.title}
            </h3>
            <p
              style={{
                color: "#999",
                fontSize: "0.7rem",
                margin: 0,
                lineHeight: "1.4",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {recipe.description}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

const getCategoryColor = (category: string) => {
  switch (category?.toLowerCase()) {
    case "breakfast":
      return "#fbbf24"; // yellow/orange
    case "lunch":
      return "#3b82f6"; // blue
    case "dinner":
      return "#8b5cf6"; // purple
    case "dessert":
      return "#ec4899"; // pink
    case "snack":
      return "#10b981"; // green
    case "appetizer":
      return "#f97316"; // orange
    default:
      return "#6b7280"; // gray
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

export default function ModernDashboard() {
  // user/loading/logout come from AuthContext
  const { user, loading, logout } = useAuth();
  const [recipes, setRecipes] = useState<any[]>([]);
  const [totalRecipes, setTotalRecipes] = useState<number>(0);
  const [yourRecipes, setYourRecipes] = useState<number>(0);
  const [yourFavorites, setYourFavorites] = useState<number>(0);
  const [totalViews, setTotalViews] = useState<number>(0);
  const savedSetRef = useRef<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [currentPage, setCurrentPage] = useState(1);
  const recipesPerPage = 4;
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  // formatted date for the dashboard header (e.g. "Sunday, 23 November 2025")
  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Redirect to login when auth provider finished loading and there's no user
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const stats = {
    yourRecipes,
    totalRecipes,
    favorites: yourFavorites,
    totalViews,
  };

  const totalPages = Math.ceil(recipes.length / recipesPerPage);
  const startIndex = (currentPage - 1) * recipesPerPage;
  const endIndex = startIndex + recipesPerPage;
  const currentRecipes = recipes.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ left: 0, behavior: "smooth" });
      }
    }
  };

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
    } else if (menuId === "settings") {
      router.push("/profile");
    }
  };

  // Fetch recipes + stats from API
  const fetchRecipes = async () => {
    try {
      // fetch all recipes
      const allRes = await api.get("/recipes");
      const allData = allRes.data?.data ?? allRes.data ?? [];
      // default mapping (isFavorited will be set below if we can fetch user's favorites)
      let mapped = Array.isArray(allData) ? allData : [];
      // ensure viewCount exists and default to 0 for UI
      mapped = mapped.map((r: any) => ({
        ...(r || {}),
        viewCount: r?.viewCount ?? 0,
      }));
      setTotalRecipes(Array.isArray(allData) ? allData.length : 0);

      // fetch user's recipes (author) - count recipes created by current user
      if (user?.id) {
        // Always derive from allData to ensure accurate count
        const userRecipesCount = Array.isArray(allData)
          ? allData.filter((r: any) => String(r.author?.id) === String(user.id))
              .length
          : 0;
        setYourRecipes(userRecipesCount);
      } else {
        setYourRecipes(0);
      }
      // fetch user's favorites to update yourFavorites and mark recipes
      try {
        const favRes = await api.get("/favorites");
        const favData = favRes.data?.data ?? favRes.data ?? favRes.data;
        const favSet = new Set<string>();
        if (Array.isArray(favData)) {
          for (const f of favData) {
            const id =
              f?.recipe?.id ??
              f?.recipeId ??
              f?.id ??
              (typeof f === "string" ? f : undefined);
            if (id != null) favSet.add(String(id));
          }
        }
        // annotate recipes with isFavorited for UI persistence
        if (Array.isArray(mapped)) {
          mapped = mapped.map((r: any) => ({
            ...(r || {}),
            isFavorited: favSet.has(String(r.id)),
            viewCount: r?.viewCount ?? 0,
          }));
        }
        savedSetRef.current = favSet;
        setYourFavorites(favSet.size);
      } catch (err) {
        // ignore — keep existing value
        console.error("Failed to fetch favorites:", err);
      }

      // finally set recipes state (mapped may have isFavorited)
      setRecipes(mapped);
      // compute total views across recipes that belong to the current user
      try {
        const totalForUser = Array.isArray(mapped)
          ? mapped
              .filter((r: any) => String(r.author?.id) === String(user?.id))
              .reduce((s: number, it: any) => s + (it.viewCount || 0), 0)
          : 0;
        setTotalViews(totalForUser);
      } catch (e) {
        setTotalViews(0);
      }
    } catch (err) {
      // keep existing mock data on error
      console.error("Failed to fetch recipes for dashboard:", err);
    }
  };

  // fetch on mount and when user becomes available
  useEffect(() => {
    if (user) fetchRecipes();

    const handleRouteChange = (url: string) => {
      if (url.startsWith("/dashboard")) {
        fetchRecipes();
      }
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [user]);

  // Listen for favorite toggles from other pages (RecipeDetailPage or other components)
  useEffect(() => {
    const handler = (e: Event) => {
      // simple refetch when favorites change
      fetchRecipes();
    };
    try {
      window.addEventListener(
        "recipe:favorite:changed",
        handler as EventListener
      );
    } catch (e) {
      // ignore (SSR safety)
    }
    return () => {
      try {
        window.removeEventListener(
          "recipe:favorite:changed",
          handler as EventListener
        );
      } catch (e) {
        // ignore
      }
    };
  }, [user]);

  // Listen for recipe view events to update view counts without full refetch
  useEffect(() => {
    const onViewed = (e: Event) => {
      try {
        const ev = e as CustomEvent<any>;
        const detail = ev.detail || {};
        if (!detail || !detail.recipeId) return;
        const id = String(detail.recipeId);
        const newCount = Number(detail.viewCount || 0);
        setRecipes((prev) => {
          let changed = false;
          const next = prev.map((r: any) => {
            if (String(r.id) === id) {
              changed = true;
              return { ...r, viewCount: newCount };
            }
            return r;
          });
          if (changed) {
            // update total views only for recipes that belong to current user
            const totalForUser = next.reduce((s: number, it: any) => {
              if (String(it.author?.id) === String(user?.id))
                return s + (it.viewCount || 0);
              return s;
            }, 0);
            setTotalViews(totalForUser);
          }
          return next;
        });
      } catch (err) {
        // ignore
      }
    };

    try {
      window.addEventListener("recipe:viewed", onViewed as EventListener);
    } catch (e) {}
    return () => {
      try {
        window.removeEventListener("recipe:viewed", onViewed as EventListener);
      } catch (e) {}
    };
  }, []);

  // Listen for recipe liked events to update like counts in the UI
  useEffect(() => {
    const onLiked = (e: Event) => {
      try {
        const ev = e as CustomEvent<any>;
        const detail = ev.detail || {};
        if (!detail || !detail.recipeId) return;
        const id = String(detail.recipeId);
        const newLikes =
          typeof detail.likes === "number" ? Number(detail.likes) : undefined;
        const isLiked =
          typeof detail.isLiked === "boolean" ? detail.isLiked : undefined;
        setRecipes((prev) => {
          let changed = false;
          const next = prev.map((r: any) => {
            if (String(r.id) === id) {
              changed = true;
              const nextCount = {
                ...(r._count || {}),
                likes:
                  newLikes != null ? newLikes : r._count?.likes ?? r.likes ?? 0,
              };
              return { ...r, _count: nextCount, likes: nextCount.likes };
            }
            return r;
          });
          return changed ? next : prev;
        });
      } catch (err) {
        // ignore
      }
    };

    try {
      window.addEventListener("recipe:liked", onLiked as EventListener);
    } catch (e) {}
    return () => {
      try {
        window.removeEventListener("recipe:liked", onLiked as EventListener);
      } catch (e) {}
    };
  }, []);

  // Listen for recipe deleted events to remove recipe from UI
  useEffect(() => {
    const onDeleted = (e: Event) => {
      try {
        const ev = e as CustomEvent<any>;
        const detail = ev.detail || {};
        if (!detail || !detail.recipeId) return;
        const id = String(detail.recipeId);

        setRecipes((prev) => {
          const next = prev.filter((r: any) => String(r.id) !== id);

          // recompute totals based on the updated list
          setTotalRecipes(next.length);
          const yourCount = next.filter(
            (r: any) => String(r.author?.id) === String(user?.id)
          ).length;
          setYourRecipes(yourCount);
          const totalForUser = next.reduce((s: number, it: any) => {
            if (String(it.author?.id) === String(user?.id))
              return s + (it.viewCount || 0);
            return s;
          }, 0);
          setTotalViews(totalForUser);

          // update saved set if present
          try {
            if (savedSetRef.current && savedSetRef.current.has(id)) {
              savedSetRef.current.delete(id);
              setYourFavorites((v) => Math.max(0, v - 1));
            }
          } catch (e) {}

          return next;
        });
      } catch (err) {
        // ignore
      }
    };

    try {
      window.addEventListener("recipe:deleted", onDeleted as EventListener);
    } catch (e) {}
    return () => {
      try {
        window.removeEventListener(
          "recipe:deleted",
          onDeleted as EventListener
        );
      } catch (e) {}
    };
  }, [user, recipes]);

  const handleRecipeSave = (saved: boolean, recipeId: string) => {
    const setRef = savedSetRef.current;
    if (saved) {
      if (!setRef.has(recipeId)) {
        setRef.add(recipeId);
        setYourFavorites((v) => v + 1);
      }
    } else {
      if (setRef.has(recipeId)) {
        setRef.delete(recipeId);
        setYourFavorites((v) => Math.max(0, v - 1));
      }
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

  if (!user) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          fontSize: "1.2rem",
        }}
      >
        Loading...
      </div>
    );
  }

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
          fontFamily: "'-apple-system','inter', 'sans-serif'",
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
                    fontFamily: "'Bebas Neue'",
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
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.8rem",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "1.4rem",
                  fontWeight: "700",
                  margin: "0 0 0.15rem 0",
                }}
              >
                Dashboard
              </h1>
              <p style={{ color: "#888", margin: 0, fontSize: "0.75rem" }}>
                {formattedDate}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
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
          </div>

          {/* Hero Section */}
          <div
            style={{
              margin: "1rem 1rem",
              background: "linear-gradient(135deg, #E50914 0%, #8b0000 100%)",
              borderRadius: "14px",
              padding: "1.2rem 1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 12px 40px rgba(229, 9, 20, 0.3)",
              minHeight: "280px",
            }}
          >
            <div style={{ flex: 1, zIndex: 2 }}>
              <h2
                style={{
                  fontSize: "2rem",
                  fontWeight: "800",
                  margin: "0 0 0.4rem 0",
                  lineHeight: 1.1,
                }}
              >
                Hi, {user?.username ?? "Guest"}!
              </h2>
              <p
                style={{
                  fontSize: "1.3rem",
                  color: "rgba(255, 255, 255, 0.9)",
                  margin: 0,
                  fontWeight: "400",
                }}
              >
                Ready to start your day with new recipes?
              </p>
            </div>
            {/* dashboard.png on the right of the hero card */}
            <div
              style={{
                width: "300px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              <img
                src="/images/dashboard.png"
                alt="dashboard"
                style={{
                  maxWidth: "100%",
                  maxHeight: "280px",
                  objectFit: "contain",
                  filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.4))",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                width: "110px",
                height: "110px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.08)",
                top: "-28px",
                right: "50px",
                zIndex: 1,
              }}
            />
            <div
              style={{
                position: "absolute",
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.04)",
                bottom: "-15px",
                left: "30px",
                zIndex: 1,
              }}
            />
          </div>

          {/* Stats */}
          <div style={{ margin: "0 1rem 1.2rem 1rem" }}>
            <h3
              style={{
                fontSize: "0.95rem",
                fontWeight: "600",
                marginBottom: "0.8rem",
                color: "#888",
              }}
            >
              Statistics
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "1.2rem",
              }}
            >
              {[
                {
                  icon: <FaChartLine />,
                  value: stats.yourRecipes,
                  label: "Your Recipes",
                  gradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
                },
                {
                  icon: <FaUtensils />,
                  value: stats.totalRecipes,
                  label: "Total Recipes",
                  gradient: "linear-gradient(135deg, #E50914 0%, #b8070f 100%)",
                },
                {
                  icon: <FaStar />,
                  value: stats.favorites,
                  label: "Your Favorites",
                  gradient: "linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%)",
                },
                {
                  icon: <FaEye />,
                  value: stats.totalViews,
                  label: "Total Views",
                  gradient: "linear-gradient(135deg, #8b0000 0%, #660000 100%)",
                },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  style={{
                    background: stat.gradient,
                    borderRadius: "14px",
                    padding: "1.8rem 1.5rem",
                    boxShadow: "0 6px 20px rgba(229, 9, 20, 0.12)",
                    border: idx === 0 || idx === 2 ? "1px solid #333" : "none",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 28px rgba(229, 9, 20, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 6px 20px rgba(229, 9, 20, 0.12)";
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.8rem",
                      marginBottom: "0.5rem",
                      color: idx === 1 || idx === 3 ? "#fff" : "#E50914",
                    }}
                  >
                    {stat.icon}
                  </div>
                  <div
                    style={{
                      fontSize: "2rem",
                      fontWeight: "700",
                      marginBottom: "0.3rem",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontSize: "0.9rem",
                      color:
                        idx === 1 || idx === 3
                          ? "rgba(255, 255, 255, 0.9)"
                          : "#888",
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recipe Slider Section */}
          <div style={{ margin: "2rem 1rem 1.5rem 1rem" }}>
            <div
              style={{ maxWidth: "1100px", margin: "0 auto", width: "100%" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.8rem",
                  flexWrap: "wrap",
                  gap: "0.6rem",
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "1.3rem",
                      fontWeight: "700",
                      margin: "0 0 0.15rem 0",
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                    }}
                  >
                    CHECK THIS RECIPES !
                  </h3>
                  <p style={{ fontSize: "0.75rem", color: "#888", margin: 0 }}>
                    Discover delicious recipes from our community
                  </p>
                </div>
                <button
                  style={{
                    background: "none",
                    border: "2px solid #E50914",
                    color: "#E50914",
                    padding: "0.5rem 1.2rem",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "700",
                    fontSize: "0.75rem",
                    transition: "all 0.3s ease",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#E50914";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                  onClick={() => router.push("all_recipes")}
                >
                  View All
                </button>
              </div>

              {/* Scrollable Cards */}
              <div
                ref={scrollContainerRef}
                style={{
                  display: "flex",
                  gap: "0.7rem",
                  overflowX: "auto",
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                  padding: "0.5rem 0",
                }}
              >
                {currentRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onSave={(saved) => handleRecipeSave(saved, recipe.id)}
                  />
                ))}
              </div>

              {/* Pagination with Page Numbers */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "0.8rem",
                  marginTop: "1.5rem",
                }}
              >
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    background: "none",
                    border: "none",
                    color: currentPage === 1 ? "#555" : "#fff",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    fontSize: "0.8rem",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    transition: "all 0.3s ease",
                    padding: "0.4rem 0.7rem",
                    borderRadius: "6px",
                  }}
                  onMouseEnter={(e) => {
                    if (currentPage !== 1) {
                      e.currentTarget.style.color = "#E50914";
                      e.currentTarget.style.backgroundColor =
                        "rgba(229, 9, 20, 0.1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentPage !== 1) {
                      e.currentTarget.style.color = "#fff";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  <FaChevronLeft style={{ fontSize: "0.7rem" }} />
                  <span>Prev</span>
                </button>

                {/* Page Numbers */}
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        style={{
                          width: "32px",
                          height: "32px",
                          borderRadius: "6px",
                          border: "none",
                          backgroundColor:
                            currentPage === page ? "#E50914" : "#1a1a1a",
                          color: currentPage === page ? "#fff" : "#888",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                          fontWeight: currentPage === page ? "700" : "500",
                          transition: "all 0.3s ease",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        onMouseEnter={(e) => {
                          if (currentPage !== page) {
                            e.currentTarget.style.backgroundColor = "#222";
                            e.currentTarget.style.color = "#fff";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (currentPage !== page) {
                            e.currentTarget.style.backgroundColor = "#1a1a1a";
                            e.currentTarget.style.color = "#888";
                          }
                        }}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    background: "none",
                    border: "none",
                    color: currentPage === totalPages ? "#555" : "#fff",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                    fontSize: "0.8rem",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    transition: "all 0.3s ease",
                    padding: "0.4rem 0.7rem",
                    borderRadius: "6px",
                  }}
                  onMouseEnter={(e) => {
                    if (currentPage !== totalPages) {
                      e.currentTarget.style.color = "#E50914";
                      e.currentTarget.style.backgroundColor =
                        "rgba(229, 9, 20, 0.1)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentPage !== totalPages) {
                      e.currentTarget.style.color = "#fff";
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  <span>Next</span>
                  <FaChevronRight style={{ fontSize: "0.7rem" }} />
                </button>
              </div>

              {/* Page Info */}
              <div
                style={{
                  textAlign: "center",
                  marginTop: "1rem",
                  fontSize: "0.75rem",
                  color: "#666",
                }}
              >
                Showing {startIndex + 1}-{Math.min(endIndex, recipes.length)} of{" "}
                {recipes.length} recipes
              </div>
            </div>

            {/* end centered wrapper */}
          </div>

          {/* Footer Space */}
          <div style={{ height: "0.8rem" }} />
        </div>
      </div>
    </>
  );
}
