import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  FaSearch,
  FaClock,
  FaUtensils,
  FaUsers,
  FaHeart,
  FaRegComment,
  FaEye,
  FaBars,
  FaEdit,
  FaTrash,
  FaShoppingCart,
} from "react-icons/fa";
import {
  MdDashboard,
  MdBook,
  MdAdd,
  MdLogout,
  MdSettings,
} from "react-icons/md";
import { IoRestaurant, IoStorefront } from "react-icons/io5";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import { useIsMobile, useIsTablet } from "@/hooks/useMediaQuery";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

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
  };
};

export default function MyRecipes() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<string | null>(null);

  // Fetch user's recipes
  useEffect(() => {
    fetchMyRecipes();
  }, []);

  // Apply search filter
  useEffect(() => {
    applySearch();
  }, [recipes, searchQuery]);

  // Handle sidebar on mobile
  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  // Listen for recipe deletion events
  useEffect(() => {
    const handleRecipeDeleted = (event: any) => {
      const { recipeId } = event.detail;
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    };

    window.addEventListener("recipe:deleted", handleRecipeDeleted);
    return () => {
      window.removeEventListener("recipe:deleted", handleRecipeDeleted);
    };
  }, []);

  const fetchMyRecipes = async () => {
    if (!user?.id) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);
      const response = await api.get(`/recipes?authorId=${user.id}`);
      const data = response.data?.data ?? response.data ?? [];
      setRecipes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching my recipes:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const applySearch = () => {
    let filtered = Array.isArray(recipes) ? [...recipes] : [];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (recipe) =>
          recipe?.title?.toLowerCase().includes(query) ||
          recipe?.description?.toLowerCase().includes(query) ||
          recipe?.category?.toLowerCase().includes(query)
      );
    }

    setFilteredRecipes(filtered);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const handleEdit = (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/recipes/edit/${recipeId}`);
  };

  const handleDeleteClick = (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecipeToDelete(recipeId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!recipeToDelete) return;

    try {
      await api.delete(`/recipes/${recipeToDelete}`);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeToDelete));
      setDeleteModalOpen(false);
      setRecipeToDelete(null);

      // Dispatch event for other components
      window.dispatchEvent(
        new CustomEvent("recipe:deleted", {
          detail: { recipeId: recipeToDelete },
        })
      );
    } catch (error) {
      console.error("Failed to delete recipe:", error);
      alert("Failed to delete recipe. Please try again.");
    }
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
              My Recipes
            </h1>
            <p
              style={{
                color: "#9ca3af",
                fontSize: isMobile ? "0.9rem" : "1rem",
              }}
            >
              Manage your personal recipe collection
            </p>
          </div>

          {/* Search Bar */}
          <div
            style={{
              backgroundColor: "#0a0a0a",
              borderRadius: "12px",
              padding: isMobile ? "1rem" : "1.5rem",
              marginBottom: "2rem",
              border: "1px solid #1a1a1a",
            }}
          >
            <div style={{ position: "relative" }}>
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
                placeholder="Search your recipes..."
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
                {searchQuery
                  ? "Try adjusting your search query"
                  : "Start creating your first recipe!"}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => router.push("/recipes/new")}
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
                  Create Recipe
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
                  onClick={() => router.push(`/recipes/${recipe.id}`)}
                  style={{
                    backgroundColor: "#0a0a0a",
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "1px solid #1a1a1a",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.borderColor = "#E50914";
                    e.currentTarget.style.boxShadow =
                      "0 12px 24px rgba(229, 9, 20, 0.15)";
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

                    {/* Difficulty Badge */}
                    <div
                      style={{
                        position: "absolute",
                        top: "0.75rem",
                        right: "0.75rem",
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

                    {/* Action Buttons */}
                    <div
                      style={{
                        position: "absolute",
                        top: "0.75rem",
                        left: "0.75rem",
                        display: "flex",
                        gap: "0.5rem",
                      }}
                    >
                      <button
                        onClick={(e) => handleEdit(recipe.id, e)}
                        style={{
                          backgroundColor: "rgba(0, 0, 0, 0.7)",
                          border: "none",
                          borderRadius: "6px",
                          padding: "0.5rem",
                          color: "#fff",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(229, 9, 20, 0.9)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 0, 0, 0.7)";
                        }}
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={(e) => handleDeleteClick(recipe.id, e)}
                        style={{
                          backgroundColor: "rgba(0, 0, 0, 0.7)",
                          border: "none",
                          borderRadius: "6px",
                          padding: "0.5rem",
                          color: "#fff",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(220, 38, 38, 0.9)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            "rgba(0, 0, 0, 0.7)";
                        }}
                      >
                        <FaTrash />
                      </button>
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

                    {/* Stats */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        paddingTop: "1rem",
                        borderTop: "1px solid #1a1a1a",
                        gap: "0.75rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          color: "#6b7280",
                          fontSize: "0.8rem",
                        }}
                      >
                        <FaHeart style={{ color: "#E50914" }} />
                        {recipe._count.favorites}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                          color: "#6b7280",
                          fontSize: "0.8rem",
                        }}
                      >
                        <FaRegComment />
                        {recipe._count.reviews}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        title="Hapus Recipe!"
        message="Apakah Anda yakin ingin menghapus recipe ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setRecipeToDelete(null);
        }}
      />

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
