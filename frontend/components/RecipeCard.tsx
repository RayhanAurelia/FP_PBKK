import React, { useState, useEffect, useRef } from "react";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaChartBar,
  FaBookmark,
  FaRegBookmark,
  FaTimes,
  FaImage,
  FaVideo,
  FaSmile,
  FaPaperclip,
  FaMapMarkerAlt,
  FaCircle,
  FaArrowLeft,
  FaEllipsisH,
} from "react-icons/fa";
import { useRouter } from "next/router";
import api from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import DeleteConfirmModal from "./DeleteConfirmModal";

interface Recipe {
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
  ingredients: { name: string; quantity: string; unit: string }[];
  instructions: { stepNumber: number; description: string }[];
  _count: {
    reviews: number;
    favorites: number;
  };
}

interface RecipeCardProps {
  recipe: Recipe;
  index?: number;
}

interface Comment {
  id: string;
  username: string;
  avatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  replyTo?: string;
}

export default function RecipeCard({
  recipe: initialRecipe,
  index = 0,
}: RecipeCardProps) {
  const [recipe, setRecipe] = useState(initialRecipe);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [hasViewed, setHasViewed] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "1",
      username: "asha",
      content:
        "Orang yang suka begadang tapi masih skincarean sebelum tidur itu lebih gila loh",
      timestamp: "22h",
      likes: 162,
    },
    {
      id: "2",
      username: "ResyHany",
      content:
        "Ini fviv banget tidur jm 5an, duluan pagi jjam setengah 7 berangkat kerja setiap hari asperti itu",
      timestamp: "5h",
      likes: 0,
    },
    {
      id: "3",
      username: "vackburner",
      content: "Menghilangkan dulu ya, harus lampak gila juga",
      timestamp: "5h",
      likes: 78,
    },
  ]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  // Increment view count when card is first rendered
  useEffect(() => {
    if (!hasViewed) {
      setRecipe((prev) => ({
        ...prev,
        viewCount: prev.viewCount + 1,
      }));
      setHasViewed(true);
    }
  }, [hasViewed]);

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
  const router = useRouter();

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
      // notify other components to remove/refetch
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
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

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    setRecipe((prev) => ({
      ...prev,
      _count: {
        ...prev._count,
        favorites: isLiked
          ? prev._count.favorites - 1
          : prev._count.favorites + 1,
      },
    }));
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  const handleCommentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/recipes/${recipe.id}#comments-section`);
  };

  const handleCardClick = () => {
    setShowDetail(true);
  };

  const handleSendComment = () => {
    if (commentText.trim()) {
      const newComment: Comment = {
        id: Date.now().toString(),
        username: "CurrentUser",
        content: commentText,
        timestamp: "Just now",
        likes: 0,
        replyTo: replyTo || undefined,
      };
      setComments([...comments, newComment]);
      setCommentText("");
      setReplyTo(null);

      // Increment comment count
      setRecipe((prev) => ({
        ...prev,
        _count: {
          ...prev._count,
          reviews: prev._count.reviews + 1,
        },
      }));
    }
  };

  const handleCommentLike = (commentId: string) => {
    setComments((prev) =>
      prev.map((comment) =>
        comment.id === commentId
          ? { ...comment, likes: comment.likes + 1 }
          : comment
      )
    );
  };

  if (showDetail) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#000",
          zIndex: 1000,
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1rem 1.5rem",
            borderBottom: "1px solid #2a2a2a",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            position: "sticky",
            top: 0,
            backgroundColor: "#000",
            zIndex: 10,
          }}
        >
          <button
            onClick={() => setShowDetail(false)}
            style={{
              background: "none",
              border: "none",
              color: "#fff",
              fontSize: "1.5rem",
              cursor: "pointer",
              padding: 0,
              display: "flex",
              alignItems: "center",
            }}
          >
            <FaArrowLeft />
          </button>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600" }}>
            Post
          </h3>
        </div>

        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          {/* Author Info */}
          <div
            style={{
              padding: "1rem 1.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
            >
              {recipe.author.avatar ? (
                <img
                  src={recipe.author.avatar}
                  alt={recipe.author.username}
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    backgroundColor: "#333",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: "600",
                  }}
                >
                  {recipe.author.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div style={{ fontWeight: "600", color: "#fff" }}>
                  {recipe.author.username}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "#888",
                    marginTop: "0.25rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span>{recipe.cookingTime} min</span>
                  <span>•</span>
                  <span>{recipe.servings} servings</span>
                  <span>•</span>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                    }}
                  >
                    <FaCircle
                      style={{
                        fontSize: "0.5rem",
                        color: getDifficultyColor(recipe.difficulty),
                      }}
                    />
                    <span style={{ textTransform: "uppercase" }}>
                      {recipe.difficulty}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              style={{
                background: "none",
                border: "none",
                color: "#888",
                fontSize: "1.2rem",
                cursor: "pointer",
                padding: "0.25rem",
              }}
            >
              •••
            </button>
          </div>

          {/* Image */}
          <div
            style={{
              width: "100%",
              aspectRatio: "4/3",
              backgroundColor: "#0a0a0a",
              position: "relative",
              overflow: "hidden",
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
                  color: "#666",
                  fontSize: "3rem",
                }}
              >
                🍽️
              </div>
            )}
          </div>

          {/* Stats Bar */}
          <div
            style={{
              padding: "0.75rem 1.5rem",
              borderBottom: "1px solid #2a2a2a",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.85rem",
              color: "#888",
            }}
          >
            <span>{recipe.viewCount} views</span>
          </div>

          {/* Actions */}
          <div
            style={{
              padding: "0.5rem 1.5rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "1px solid #2a2a2a",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                alignItems: "center",
                width: "50px",
              }}
            >
              <button
                onClick={handleLike}
                style={{
                  background: "none",
                  border: "none",
                  color: isLiked ? "#8B6F47" : "#888",
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.5rem",
                  transition: "color 0.2s ease",
                }}
              >
                {isLiked ? <FaHeart /> : <FaRegHeart />}
                <span style={{ fontSize: "0.85rem" }}>
                  {recipe._count.favorites}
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
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.5rem",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = "#8B6F47";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = "#888";
                }}
              >
                <FaRegComment />
                <span style={{ fontSize: "0.85rem" }}>
                  {recipe._count.reviews}
                </span>
              </button>

              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "#888",
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.5rem",
                  transition: "color 0.2s ease",
                }}
              >
                <FaChartBar />
                <span style={{ fontSize: "0.85rem" }}>{recipe.viewCount}</span>
              </button>
            </div>

            <button
              onClick={handleSave}
              style={{
                background: "none",
                border: "none",
                color: isSaved ? "#8B6F47" : "#888",
                fontSize: "1.2rem",
                cursor: "pointer",
                padding: "0.5rem",
                transition: "color 0.2s ease",
              }}
            >
              {isSaved ? <FaBookmark /> : <FaRegBookmark />}
            </button>
          </div>

          {/* Recipe Details */}
          <div style={{ padding: "1.5rem" }}>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                margin: "0 0 0.5rem 0",
                color: "#fff",
              }}
            >
              {recipe.title}
            </h2>
            <p
              style={{
                color: "#ccc",
                fontSize: "1rem",
                margin: "0 0 1.5rem 0",
                lineHeight: "1.6",
              }}
            >
              {recipe.description}
            </p>

            {/* Ingredients */}
            {recipe.ingredients && recipe.ingredients.length > 0 && (
              <div style={{ marginBottom: "1.5rem" }}>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    marginBottom: "0.75rem",
                    color: "#fff",
                  }}
                >
                  Ingredients
                </h3>
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                  }}
                >
                  {recipe.ingredients.map((ingredient, idx) => (
                    <li
                      key={idx}
                      style={{
                        padding: "0.5rem 0",
                        color: "#ccc",
                        borderBottom: "1px solid #2a2a2a",
                      }}
                    >
                      {ingredient.quantity} {ingredient.unit} {ingredient.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Instructions */}
            {recipe.instructions && recipe.instructions.length > 0 && (
              <div style={{ marginBottom: "1.5rem" }}>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    marginBottom: "0.75rem",
                    color: "#fff",
                  }}
                >
                  Instructions
                </h3>
                <ol
                  style={{
                    padding: "0 0 0 1.5rem",
                    margin: 0,
                  }}
                >
                  {recipe.instructions
                    .sort((a, b) => a.stepNumber - b.stepNumber)
                    .map((instruction) => (
                      <li
                        key={instruction.stepNumber}
                        style={{
                          padding: "0.5rem 0",
                          color: "#ccc",
                          lineHeight: "1.6",
                        }}
                      >
                        {instruction.description}
                      </li>
                    ))}
                </ol>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div
            style={{
              borderTop: "1px solid #2a2a2a",
              padding: "1.5rem",
            }}
          >
            <h3
              style={{
                fontSize: "1.1rem",
                fontWeight: "600",
                marginBottom: "1rem",
                color: "#fff",
              }}
            >
              Comments
            </h3>

            {comments.map((comment, idx) => (
              <div
                key={comment.id}
                style={{
                  marginBottom: idx === comments.length - 1 ? 0 : "1.5rem",
                  paddingBottom: "1rem",
                  borderBottom:
                    idx === comments.length - 1 ? "none" : "1px solid #2a2a2a",
                }}
              >
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: "#333",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "600",
                      flexShrink: 0,
                    }}
                  >
                    {comment.username.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        marginBottom: "0.25rem",
                      }}
                    >
                      <span style={{ fontWeight: "600", fontSize: "0.95rem" }}>
                        {comment.username}
                      </span>
                      <span style={{ color: "#666", fontSize: "0.85rem" }}>
                        · {comment.timestamp}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "0 0 0.5rem 0",
                        color: "#ccc",
                        fontSize: "0.95rem",
                        lineHeight: "1.5",
                      }}
                    >
                      {comment.content}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        gap: "1rem",
                        alignItems: "center",
                        fontSize: "0.85rem",
                        color: "#666",
                      }}
                    >
                      <button
                        onClick={() => handleCommentLike(comment.id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#666",
                          cursor: "pointer",
                          padding: 0,
                          display: "flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        <FaRegHeart style={{ fontSize: "0.9rem" }} />
                        {comment.likes > 0 && <span>{comment.likes}</span>}
                      </button>
                      <button
                        onClick={() => setReplyTo(comment.username)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#666",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Comment Input */}
          <div
            style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #2a2a2a",
              position: "sticky",
              bottom: 0,
              backgroundColor: "#000",
            }}
          >
            {replyTo && (
              <div
                style={{
                  marginBottom: "0.5rem",
                  padding: "0.5rem",
                  backgroundColor: "#1a1a1a",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontSize: "0.85rem", color: "#666" }}>
                  Replying to{" "}
                  <span style={{ color: "#1d9bf0" }}>{replyTo}</span>
                </span>
                <button
                  onClick={() => setReplyTo(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#666",
                    cursor: "pointer",
                    padding: 0,
                    fontSize: "0.9rem",
                  }}
                >
                  <FaTimes />
                </button>
              </div>
            )}
            <div
              style={{
                display: "flex",
                gap: "0.75rem",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "#333",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: "600",
                  flexShrink: 0,
                }}
              >
                U
              </div>
              <div style={{ flex: 1 }}>
                <textarea
                  placeholder="Post your reply"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendComment();
                    }
                  }}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    border: "none",
                    outline: "none",
                    color: "#fff",
                    fontSize: "0.95rem",
                    padding: "0.5rem 0",
                    resize: "none",
                    minHeight: "60px",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "0.5rem",
                  }}
                >
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        color: "#1d9bf0",
                        fontSize: "1rem",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <FaImage />
                    </button>
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        color: "#1d9bf0",
                        fontSize: "1rem",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <FaVideo />
                    </button>
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        color: "#1d9bf0",
                        fontSize: "1rem",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      <FaSmile />
                    </button>
                  </div>
                  <button
                    onClick={handleSendComment}
                    disabled={!commentText.trim()}
                    style={{
                      backgroundColor: commentText.trim()
                        ? "#1d9bf0"
                        : "#0a4d6e",
                      color: commentText.trim() ? "#fff" : "#666",
                      border: "none",
                      borderRadius: "20px",
                      padding: "0.5rem 1.25rem",
                      cursor: commentText.trim() ? "pointer" : "not-allowed",
                      fontWeight: "600",
                      fontSize: "0.9rem",
                    }}
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
        onClick={handleCardClick}
        style={{
          backgroundColor: "#1a1a1a",
          position: "relative",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow = "0 8px 24px rgba(139, 111, 71, 0.3)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.3)";
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #2a2a2a",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}
          >
            {recipe.author.avatar ? (
              <img
                src={recipe.author.avatar}
                alt={recipe.author.username}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "#333",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                {recipe.author.username.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div style={{ fontWeight: "600", color: "#fff" }}>
                {recipe.author.username}
              </div>
              <div
                style={{
                  fontSize: "0.8rem",
                  color: "#888",
                  marginTop: "0.25rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span>{recipe.cookingTime} min</span>
                <span>•</span>
                <span>{recipe.servings} servings</span>
                <span>•</span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                  }}
                >
                  <FaCircle
                    style={{
                      fontSize: "0.4rem",
                      color: getDifficultyColor(recipe.difficulty),
                    }}
                  />
                  <span style={{ textTransform: "uppercase" }}>
                    {recipe.difficulty}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "none",
              border: "none",
              color: "#888",
              fontSize: "1.2rem",
              cursor: "pointer",
              padding: "0.25rem",
            }}
          >
            {/* Options button top-right */}
            <div
              ref={optionsRef}
              style={{ position: "absolute", top: 10, right: 12, zIndex: 5 }}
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
                    marginTop: 6,
                    background: "#0f0f0f",
                    border: "1px solid rgba(255,255,255,0.04)",
                    borderRadius: 8,
                    padding: "6px 0",
                    minWidth: 140,
                    boxShadow: "0 8px 30px rgba(0,0,0,0.6)",
                  }}
                >
                  {String(user?.id) === String(recipe.author.id) ? (
                    <>
                      <button
                        onClick={handleEdit}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 12px",
                          background: "transparent",
                          border: "none",
                          color: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 12px",
                          background: "transparent",
                          border: "none",
                          color: "#ff6b6b",
                          cursor: "pointer",
                        }}
                      >
                        Delete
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
                        textAlign: "left",
                        padding: "8px 12px",
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      View only
                    </button>
                  )}
                </div>
              )}
            </div>
            •••
          </button>
        </div>

        {/* Image */}
        <div
          style={{
            width: "100%",
            aspectRatio: "4/3",
            backgroundColor: "#0a0a0a",
            position: "relative",
            overflow: "hidden",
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
                color: "#666",
                fontSize: "3rem",
              }}
            >
              🍽️
            </div>
          )}
        </div>

        {/* Actions */}
        <div
          style={{
            padding: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "7rem",
              alignItems: "center",
              width: "100%",
              marginTop: "1rem",
            }}
          >
            {/* LIKE BUTTON */}
            <button
              onClick={handleLike}
              style={{
                width: "42px",
                height: "42px",
                background: "none",
                border: "none",
                color: isLiked ? "#8B6F47" : "#fff",
                fontSize: "1.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                transition: "transform 0.2s ease, background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.background = "rgba(139, 111, 71, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.background = "none";
              }}
            >
              {isLiked ? <FaHeart /> : <FaRegHeart />}
              <span
                style={{ marginLeft: "6px", fontSize: "1rem", color: "#ccc" }}
              >
                {recipe._count.favorites}
              </span>
            </button>

            {/* COMMENT BUTTON */}
            <button
              onClick={handleCommentClick}
              style={{
                width: "42px",
                height: "42px",
                background: "none",
                border: "none",
                color: "#fff",
                fontSize: "1.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                transition: "transform 0.2s ease, background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.background = "rgba(139, 111, 71, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.background = "none";
              }}
            >
              <FaRegComment />
              <span
                style={{ marginLeft: "6px", fontSize: "1rem", color: "#ccc" }}
              >
                {recipe._count.reviews}
              </span>
            </button>

            {/* VIEW / CHART BUTTON */}
            <button
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "42px",
                height: "42px",
                background: "none",
                border: "none",
                color: "#fff",
                fontSize: "1.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                transition: "transform 0.2s ease, background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.background = "rgba(139, 111, 71, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.background = "none";
              }}
            >
              <FaChartBar />
              <span
                style={{ marginLeft: "6px", fontSize: "1rem", color: "#ccc" }}
              >
                {recipe.viewCount}
              </span>
            </button>
          </div>

          {/* SAVE BUTTON */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "1rem",
            }}
          >
            <button
              onClick={handleSave}
              style={{
                width: "42px",
                height: "42px",
                background: "none",
                border: "none",
                color: isSaved ? "#8B6F47" : "#fff",
                fontSize: "1.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                transition: "transform 0.2s ease, background 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.1)";
                e.currentTarget.style.background = "rgba(139, 111, 71, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.background = "none";
              }}
            >
              {isSaved ? <FaBookmark /> : <FaRegBookmark />}
            </button>
          </div>
        </div>

        {/* Recipe Info */}
        <div style={{ padding: "0 1rem 1rem 1rem" }}>
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: "700",
              margin: "0 0 0.5rem 0",
              color: "#fff",
            }}
          >
            {recipe.title}
          </h3>
          <p
            style={{
              color: "#888",
              fontSize: "0.9rem",
              margin: "0 0 0.75rem 0",
              lineHeight: "1.5",
            }}
          >
            {recipe.description}
          </p>
        </div>
      </div>
    </>
  );
}
