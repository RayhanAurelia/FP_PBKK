import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  FaSearch,
  FaFilter,
  FaClock,
  FaUtensils,
  FaUsers,
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaEye,
  FaTimes,
  FaBars,
  FaChartLine,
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
import { useIsMobile, useIsTablet } from "@/hooks/useMediaQuery";

type Recipe = {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  cookingTime: number;
  servings: number;
  viewCount: number;
  category: string;
  images: { imageUrl: string }[];
  createdAt: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  _count: {
    reviews: number;
    favorites: number;
    likes?: number;
  };
  likes?: number;
  isFavorited?: boolean;
  isLiked?: boolean;
};

type FilterState = {
  cookingTime: "all" | "quick" | "long"; // quick: <15min, long: >15min
  difficulty: "all" | "easy" | "medium" | "hard";
  servings: "all" | "small" | "large"; // small: <5, large: >=5
  category:
    | "all"
    | "breakfast"
    | "lunch"
    | "dinner"
    | "dessert"
    | "snack"
    | "appetizer";
  favorites: boolean; // filter for favorited recipes only
};

export default function AllRecipes() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [filters, setFilters] = useState<FilterState>({
    cookingTime: "all",
    difficulty: "all",
    servings: "all",
    category: "all",
    favorites: false,
  });
  const [userFavorites, setUserFavorites] = useState<string[]>([]);
  const [likedRecipes, setLikedRecipes] = useState<Set<string>>(new Set());

  // Fetch all recipes
  useEffect(() => {
    fetchRecipes();
  }, []);

  // Fetch likes status for all recipes
  useEffect(() => {
    if (user && recipes.length > 0) {
      fetchLikesStatus();
    }
  }, [user, recipes]);

  // Apply filters and search
  useEffect(() => {
    applyFiltersAndSearch();
  }, [recipes, filters, searchQuery]);

  // Handle sidebar on mobile
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  // Fetch user favorites
  useEffect(() => {
    if (user?.id) {
      fetchUserFavorites();
    }
  }, [user]);

  const fetchUserFavorites = async () => {
    try {
      const response = await api.get("/favorites");
      // Response is array of favorites with nested recipe data
      const favorites = response.data ?? [];
      const favoriteIds = favorites
        .map((fav: any) => fav.recipe?.id)
        .filter(Boolean);
      setUserFavorites(favoriteIds);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      setUserFavorites([]);
    }
  };

  const fetchLikesStatus = async () => {
    try {
      const liked = new Set<string>();
      for (const recipe of recipes) {
        try {
          const res = await api.get(`/recipes/${recipe.id}/like`);
          if (res.data?.isLiked) {
            liked.add(recipe.id);
          }
        } catch (err) {
          // ignore
        }
      }
      setLikedRecipes(liked);
    } catch (error) {
      console.error("Error fetching likes status:", error);
    }
  };

  const handleLike = async (e: React.MouseEvent, recipeId: string) => {
    e.stopPropagation();
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const wasLiked = likedRecipes.has(recipeId);
      const newLiked = new Set(likedRecipes);

      if (wasLiked) {
        newLiked.delete(recipeId);
      } else {
        newLiked.add(recipeId);
      }
      setLikedRecipes(newLiked);

      // Update local state optimistically
      setRecipes((prev) =>
        prev.map((r) => {
          if (r.id === recipeId) {
            const currentLikes = r._count?.likes || r.likes || 0;
            return {
              ...r,
              likes: wasLiked ? currentLikes - 1 : currentLikes + 1,
              _count: {
                ...r._count,
                likes: wasLiked ? currentLikes - 1 : currentLikes + 1,
              },
            };
          }
          return r;
        })
      );

      const res = await api.post(`/recipes/${recipeId}/like`);
      const actualLikes = res.data?.likes || res.data?._count?.likes;

      // Update with actual data from server
      setRecipes((prev) =>
        prev.map((r) => {
          if (r.id === recipeId && actualLikes !== undefined) {
            return {
              ...r,
              likes: actualLikes,
              _count: {
                ...r._count,
                likes: actualLikes,
              },
            };
          }
          return r;
        })
      );

      // Dispatch event for dashboard sync
      window.dispatchEvent(
        new CustomEvent("recipe:liked", {
          detail: { recipeId, isLiked: !wasLiked, likes: actualLikes },
        })
      );
    } catch (error: any) {
      console.error("Error toggling like:", error);
      // Revert on error
      fetchRecipes();
      fetchLikesStatus();
    }
  };

  const handleCardClick = async (recipeId: string) => {
    try {
      // Increment view count
      await api.post(`/recipes/${recipeId}/view`);
    } catch (error) {
      console.error("Error incrementing view:", error);
    }
    router.push(`/recipes/${recipeId}`);
  };

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/recipes");
      // Handle different response structures
      const data = response.data?.data ?? response.data ?? [];
      setRecipes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching recipes:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSearch = () => {
    let filtered = Array.isArray(recipes) ? [...recipes] : [];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (recipe) =>
          recipe?.title?.toLowerCase().includes(query) ||
          recipe?.description?.toLowerCase().includes(query) ||
          recipe?.category?.toLowerCase().includes(query) ||
          recipe?.author?.username?.toLowerCase().includes(query)
      );
    }

    // Cooking time filter
    if (filters.cookingTime === "quick") {
      filtered = filtered.filter((recipe) => (recipe?.cookingTime ?? 0) < 15);
    } else if (filters.cookingTime === "long") {
      filtered = filtered.filter((recipe) => (recipe?.cookingTime ?? 0) >= 15);
    }

    // Difficulty filter
    if (filters.difficulty !== "all") {
      filtered = filtered.filter(
        (recipe) =>
          recipe?.difficulty?.toLowerCase() === filters.difficulty.toLowerCase()
      );
    }

    // Servings filter
    if (filters.servings === "small") {
      filtered = filtered.filter((recipe) => (recipe?.servings ?? 0) < 5);
    } else if (filters.servings === "large") {
      filtered = filtered.filter((recipe) => (recipe?.servings ?? 0) >= 5);
    }

    // Category filter
    if (filters.category !== "all") {
      filtered = filtered.filter(
        (recipe) =>
          recipe?.category?.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Favorites filter
    if (filters.favorites) {
      filtered = filtered.filter((recipe) => userFavorites.includes(recipe.id));
    }

    setFilteredRecipes(filtered);
  };

  const clearFilters = () => {
    setFilters({
      cookingTime: "all",
      difficulty: "all",
      servings: "all",
      category: "all",
      favorites: false,
    });
    setSearchQuery("");
  };

  const hasActiveFilters = () => {
    return (
      filters.cookingTime !== "all" ||
      filters.difficulty !== "all" ||
      filters.servings !== "all" ||
      filters.category !== "all" ||
      filters.favorites ||
      searchQuery.trim() !== ""
    );
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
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

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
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

  return (
    <div
      style={{ display: "flex", minHeight: "100vh", backgroundColor: "#000" }}
    >
      {/* Sidebar */}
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
              backgroundColor: "rgba(229, 9, 20, 0.1)",
              border: "none",
              borderLeft: "3px solid #E50914",
              color: "#E50914",
              cursor: "pointer",
              transition: "all 0.3s ease",
              fontSize: "0.95rem",
              fontWeight: "600",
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
                <FaChartLine />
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
          marginLeft: isMobile ? "0" : sidebarOpen ? "240px" : "60px",
          padding: isMobile ? "1rem" : "2rem",
          minHeight: "100vh",
          transition: "margin-left 0.3s ease",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto", width: "100%" }}>
          {/* Header */}
          <div
            style={{
              marginBottom: "2rem",
              marginTop: isMobile ? "3rem" : "0",
            }}
          >
            <h1
              style={{
                fontSize: isMobile ? "1.75rem" : "2.5rem",
                fontWeight: "bold",
                color: "#fff",
                marginBottom: "0.5rem",
              }}
            >
              All Recipes
            </h1>
            <p
              style={{
                color: "#9ca3af",
                fontSize: isMobile ? "0.9rem" : "1rem",
              }}
            >
              Explore delicious recipes from our community
            </p>
          </div>

          {/* Search and Filter Bar */}
          <div
            style={{
              backgroundColor: "#0a0a0a",
              borderRadius: "12px",
              padding: isMobile ? "1rem" : "1.5rem",
              marginBottom: "2rem",
              border: "1px solid #1a1a1a",
            }}
          >
            {/* Search Bar */}
            <div
              style={{
                display: "flex",
                gap: "1rem",
                marginBottom: showFilters ? "1.5rem" : "0",
                flexDirection: isMobile ? "column" : "row",
              }}
            >
              <div style={{ flex: 1, position: "relative" }}>
                <FaSearch
                  style={{
                    position: "absolute",
                    left: "1rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#6b7280",
                    fontSize: "1rem",
                  }}
                />
                <input
                  type="text"
                  placeholder="Search recipes, ingredients, or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.875rem 1rem 0.875rem 3rem",
                    backgroundColor: "#1a1a1a",
                    border: "1px solid #2a2a2a",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "0.95rem",
                    outline: "none",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#E50914";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = "#2a2a2a";
                  }}
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  padding: "0.875rem 1.5rem",
                  backgroundColor: showFilters ? "#E50914" : "#1a1a1a",
                  border: `1px solid ${showFilters ? "#E50914" : "#2a2a2a"}`,
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "0.95rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!showFilters) {
                    e.currentTarget.style.backgroundColor = "#2a2a2a";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!showFilters) {
                    e.currentTarget.style.backgroundColor = "#1a1a1a";
                  }
                }}
              >
                <FaFilter />
                {isMobile ? "Filter" : "Filters"}
                {hasActiveFilters() && (
                  <span
                    style={{
                      backgroundColor: "#E50914",
                      color: "#fff",
                      borderRadius: "50%",
                      width: "20px",
                      height: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                    }}
                  >
                    !
                  </span>
                )}
              </button>

              {hasActiveFilters() && (
                <button
                  onClick={clearFilters}
                  style={{
                    padding: "0.875rem 1.5rem",
                    backgroundColor: "transparent",
                    border: "1px solid #E50914",
                    borderRadius: "8px",
                    color: "#E50914",
                    fontSize: "0.95rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                    e.currentTarget.style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#E50914";
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Filter Options */}
            {showFilters && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isMobile
                    ? "1fr"
                    : isTablet
                    ? "repeat(2, 1fr)"
                    : "repeat(3, 1fr)",
                  gap: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #2a2a2a",
                }}
              >
                {/* Cooking Time Filter */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaClock style={{ color: "#E50914" }} />
                    Cooking Time
                  </label>
                  <select
                    value={filters.cookingTime}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        cookingTime: e.target.value as any,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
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
                    <option value="all">All Times</option>
                    <option value="quick">Quick (&lt;15 min)</option>
                    <option value="long">Long (≥15 min)</option>
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaUtensils style={{ color: "#E50914" }} />
                    Difficulty
                  </label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        difficulty: e.target.value as any,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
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
                    <option value="all">All Levels</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                {/* Servings Filter */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <FaUsers style={{ color: "#E50914" }} />
                    Servings
                  </label>
                  <select
                    value={filters.servings}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        servings: e.target.value as any,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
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
                    <option value="all">All Servings</option>
                    <option value="small">Small (&lt;5 servings)</option>
                    <option value="large">Large (≥5 servings)</option>
                  </select>
                </div>

                {/* Category Filter */}
                <div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      color: "#9ca3af",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      fontWeight: "500",
                    }}
                  >
                    <IoRestaurant style={{ color: "#E50914" }} />
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        category: e.target.value as any,
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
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
                    <option value="all">All Categories</option>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="dessert">Dessert</option>
                    <option value="snack">Snack</option>
                    <option value="appetizer">Appetizer</option>
                  </select>
                </div>

                {/* Favorites Filter */}
                {user && (
                  <div>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        color: "#9ca3af",
                        fontSize: "0.85rem",
                        marginBottom: "0.5rem",
                        fontWeight: "500",
                      }}
                    >
                      <FaHeart style={{ color: "#E50914" }} />
                      Favorites Only
                    </label>
                    <button
                      onClick={() =>
                        setFilters({
                          ...filters,
                          favorites: !filters.favorites,
                        })
                      }
                      style={{
                        width: "100%",
                        padding: "0.75rem",
                        backgroundColor: filters.favorites
                          ? "#E50914"
                          : "#1a1a1a",
                        border: `1px solid ${
                          filters.favorites ? "#E50914" : "#2a2a2a"
                        }`,
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "0.9rem",
                        fontWeight: "500",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                      }}
                      onMouseEnter={(e) => {
                        if (!filters.favorites) {
                          e.currentTarget.style.backgroundColor = "#2a2a2a";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!filters.favorites) {
                          e.currentTarget.style.backgroundColor = "#1a1a1a";
                        }
                      }}
                    >
                      {filters.favorites ? (
                        <>
                          <FaHeart /> Showing Favorites
                        </>
                      ) : (
                        <>
                          <FaRegHeart /> Show Favorites
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Count */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
            }}
          >
            <p style={{ color: "#9ca3af", fontSize: "0.95rem" }}>
              {loading
                ? "Loading recipes..."
                : `${filteredRecipes.length} recipe${
                    filteredRecipes.length !== 1 ? "s" : ""
                  } found`}
            </p>
          </div>

          {/* Recipe Grid */}
          {loading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "400px",
              }}
            >
              <div
                style={{
                  color: "#9ca3af",
                  fontSize: "1.1rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <div
                  style={{
                    width: "24px",
                    height: "24px",
                    border: "3px solid #2a2a2a",
                    borderTopColor: "#E50914",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }}
                />
                Loading recipes...
              </div>
            </div>
          ) : filteredRecipes.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "4rem 2rem",
                backgroundColor: "#0a0a0a",
                borderRadius: "12px",
                border: "1px solid #1a1a1a",
              }}
            >
              <IoRestaurant
                style={{
                  fontSize: "4rem",
                  color: "#2a2a2a",
                  marginBottom: "1rem",
                }}
              />
              <h3
                style={{
                  color: "#fff",
                  fontSize: "1.5rem",
                  marginBottom: "0.5rem",
                }}
              >
                No recipes found
              </h3>
              <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
                Try adjusting your filters or search query
              </p>
              {hasActiveFilters() && (
                <button
                  onClick={clearFilters}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#E50914",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "0.95rem",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#b20710";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "1fr"
                  : isTablet
                  ? "repeat(2, 1fr)"
                  : "repeat(3, 1fr)",
                gap: isMobile ? "1rem" : "1.5rem",
              }}
            >
              {filteredRecipes.map((recipe) => (
                <div
                  key={recipe.id}
                  onClick={() => handleCardClick(recipe.id)}
                  style={{
                    backgroundColor: "#0a0a0a",
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "2px solid #1a1a1a",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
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
                  {/* Recipe Image */}
                  <div
                    style={{
                      width: "100%",
                      height: "200px",
                      position: "relative",
                      overflow: "hidden",
                      backgroundColor: "#1a1a1a",
                    }}
                  >
                    {recipe.images && recipe.images.length > 0 ? (
                      <img
                        src={recipe.images[0].imageUrl}
                        alt={recipe.title}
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
                        <IoRestaurant style={{ fontSize: "3rem" }} />
                      </div>
                    )}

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

                      {/* Difficulty Badge */}
                      <div
                        style={{
                          backgroundColor: getDifficultyColor(
                            recipe.difficulty
                          ),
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
                    </div>
                  </div>

                  {/* Recipe Info */}
                  <div style={{ padding: "1.25rem" }}>
                    {/* Title */}
                    <h3
                      style={{
                        color: "#fff",
                        fontSize: "1.1rem",
                        fontWeight: "600",
                        marginBottom: "0.5rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {recipe.title}
                    </h3>

                    {/* Description */}
                    <p
                      style={{
                        color: "#9ca3af",
                        fontSize: "0.85rem",
                        marginBottom: "1rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        lineHeight: "1.4",
                      }}
                    >
                      {recipe.description}
                    </p>

                    {/* Meta Info */}
                    <div
                      style={{
                        display: "flex",
                        gap: "1rem",
                        marginBottom: "1rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.375rem",
                          color: "#6b7280",
                          fontSize: "0.8rem",
                        }}
                      >
                        <FaClock style={{ color: "#E50914" }} />
                        {recipe.cookingTime} min
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.375rem",
                          color: "#6b7280",
                          fontSize: "0.8rem",
                        }}
                      >
                        <FaUsers style={{ color: "#E50914" }} />
                        {recipe.servings} servings
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.375rem",
                          color: "#6b7280",
                          fontSize: "0.8rem",
                        }}
                      >
                        <FaEye style={{ color: "#E50914" }} />
                        {recipe.viewCount}
                      </div>
                    </div>

                    {/* Author and Stats */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingTop: "1rem",
                        borderTop: "1px solid #1a1a1a",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <div
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            backgroundColor: "#E50914",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            fontSize: "0.75rem",
                            fontWeight: "600",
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
                        <span
                          style={{
                            color: "#9ca3af",
                            fontSize: "0.8rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "100px",
                          }}
                        >
                          {recipe.author.username}
                        </span>
                      </div>

                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <button
                          onClick={(e) => handleLike(e, recipe.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                            background: "none",
                            border: "none",
                            color: likedRecipes.has(recipe.id)
                              ? "#E50914"
                              : "#6b7280",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            transition: "all 0.2s",
                            padding: "0.25rem",
                            borderRadius: "4px",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = "#E50914";
                            e.currentTarget.style.transform = "scale(1.1)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = likedRecipes.has(
                              recipe.id
                            )
                              ? "#E50914"
                              : "#6b7280";
                            e.currentTarget.style.transform = "scale(1)";
                          }}
                        >
                          {likedRecipes.has(recipe.id) ? (
                            <FaHeart />
                          ) : (
                            <FaRegHeart />
                          )}
                          {recipe._count?.likes || recipe.likes || 0}
                        </button>
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(
                              `/recipes/${recipe.id}#comments-section`
                            );
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                            color: "#6b7280",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            transition: "color 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = "#E50914";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = "#6b7280";
                          }}
                        >
                          <FaRegComment />
                          {recipe._count.reviews}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CSS for spinner animation */}
      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
