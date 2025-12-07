import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";
import { useIsMobile } from "@/hooks/useMediaQuery";

type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
    email: string;
    avatar?: string;
  };
  parentId?: string | null;
};

type CommentThread = Review & {
  replies: Review[];
};

type CommentsProps = {
  recipeId: string;
  onCommentCountChange?: (count: number) => void;
};

export default function Comments({
  recipeId,
  onCommentCountChange,
}: CommentsProps) {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [threads, setThreads] = useState<CommentThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyToParentId, setReplyToParentId] = useState<string | null>(null);
  const [replyInputs, setReplyInputs] = useState<{ [key: string]: string }>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState("");

  useEffect(() => {
    if (recipeId) {
      fetchReviews();
    }
  }, [recipeId]);

  useEffect(() => {
    // Organize comments into threads based on parentId stored in comment text
    // Parent comments don't have parentId marker
    const parentComments = reviews.filter((r) => {
      // Check if comment has parentId marker format: [PARENT:id]
      return !r.comment.includes("[PARENT:");
    });

    const threadList: CommentThread[] = parentComments.map((parent) => ({
      ...parent,
      replies: reviews.filter((r) => {
        // Check if this comment is a reply to current parent
        return r.comment.includes(`[PARENT:${parent.id}]`);
      }),
    }));
    setThreads(threadList);
  }, [reviews]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/recipes/${recipeId}/reviews`);
      const data = response.data?.data ?? response.data ?? [];
      const reviewsArray = Array.isArray(data) ? data : [];
      setReviews(reviewsArray);

      if (onCommentCountChange) {
        onCommentCountChange(reviewsArray.length);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !user) return;

    try {
      setSubmitting(true);
      await api.post(`/recipes/${recipeId}/reviews`, {
        rating: 5,
        comment: newComment.trim(),
      });

      setNewComment("");
      await fetchReviews();
    } catch (error: any) {
      console.error("Error posting comment:", error);
      alert(error.response?.data?.message || "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReply = async (
    parentUsername: string,
    parentId: string
  ) => {
    const replyText = replyInputs[parentUsername];
    if (!replyText?.trim() || !user) return;

    try {
      setSubmitting(true);
      // Store parentId in comment text with special marker
      await api.post(`/recipes/${recipeId}/reviews`, {
        rating: 5,
        comment: `[PARENT:${parentId}]@${parentUsername} ${replyText.trim()}`,
      });

      setReplyInputs({ ...replyInputs, [parentUsername]: "" });
      setReplyToId(null);
      setReplyToParentId(null);
      await fetchReviews();
    } catch (error: any) {
      console.error("Error posting reply:", error);
      alert(error.response?.data?.message || "Failed to post reply");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = async (reviewId: string) => {
    if (!editingComment.trim()) return;

    try {
      setSubmitting(true);
      await api.patch(`/reviews/${reviewId}`, {
        rating: 5,
        comment: editingComment.trim(),
      });
      setEditingId(null);
      setEditingComment("");
      await fetchReviews();
    } catch (error: any) {
      console.error("Error updating comment:", error);
      alert(error.response?.data?.message || "Failed to update comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (reviewId: string) => {
    if (!confirm("Yakin ingin menghapus komentar ini?")) return;

    try {
      await api.delete(`/reviews/${reviewId}`);
      await fetchReviews();
    } catch (error: any) {
      console.error("Error deleting comment:", error);
      alert(error.response?.data?.message || "Failed to delete comment");
    }
  };

  const startEdit = (review: Review) => {
    // Remove the parent marker from comment if exists
    const cleanComment = review.comment.replace(/\[PARENT:.*?\]/, "");
    setEditingId(review.id);
    setEditingComment(cleanComment);
    setReplyToId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingComment("");
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return `${seconds} detik lalu`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} hari lalu`;
    return date.toLocaleDateString("id-ID");
  };

  const toggleReply = (threadId: string) => {
    setReplyToId(replyToId === threadId ? null : threadId);
  };

  return (
    <div
      id="comments-section"
      style={{
        backgroundColor: "#0a0a0a",
        borderRadius: "12px",
        padding: isMobile ? "1.5rem" : "2rem",
        border: "1px solid #1a1a1a",
        minHeight: "600px",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h2
          style={{
            fontSize: isMobile ? "1.5rem" : "1.8rem",
            fontWeight: "bold",
            color: "#fff",
            marginBottom: "0.5rem",
          }}
        >
          {reviews.length} Komentar
        </h2>
        <div
          style={{
            height: "3px",
            width: "160px",
            backgroundColor: "#8B6F47",
            borderRadius: "2px",
          }}
        />
      </div>

      {/* Main Comment Input */}
      {user ? (
        <div
          style={{
            backgroundColor: "#1a1a1a",
            borderRadius: "12px",
            padding: isMobile ? "1.25rem" : "1.5rem",
            marginBottom: "2rem",
            border: "1px solid #2a2a2a",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}
          >
            {/* Avatar */}
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                backgroundColor: "#8B6F47",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: "600",
                fontSize: "1.1rem",
                flexShrink: 0,
                overflow: "hidden",
              }}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username || "User"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                user.username?.charAt(0).toUpperCase() || "U"
              )}
            </div>

            <div style={{ flex: 1 }}>
              {/* Comment Textarea */}
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Tulis komentar..."
                rows={5}
                style={{
                  width: "100%",
                  padding: "1rem",
                  backgroundColor: "#0a0a0a",
                  border: "1px solid #2a2a2a",
                  borderRadius: "10px",
                  color: "#fff",
                  fontSize: "0.95rem",
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "inherit",
                  minHeight: "120px",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#8B6F47";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#2a2a2a";
                }}
              />

              {/* Submit Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "1rem",
                }}
              >
                <button
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || submitting}
                  style={{
                    padding: "0.75rem 2rem",
                    backgroundColor:
                      !newComment.trim() || submitting ? "#2a2a2a" : "#8B6F47",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "0.95rem",
                    fontWeight: "600",
                    cursor:
                      !newComment.trim() || submitting
                        ? "not-allowed"
                        : "pointer",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (newComment.trim() && !submitting) {
                      e.currentTarget.style.backgroundColor = "#6d5638";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (newComment.trim() && !submitting) {
                      e.currentTarget.style.backgroundColor = "#8B6F47";
                    }
                  }}
                >
                  {submitting ? "Mengirim..." : "Kirim"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: "#1a1a1a",
            borderRadius: "12px",
            padding: "1.5rem",
            marginBottom: "2rem",
            border: "1px solid #2a2a2a",
            textAlign: "center",
          }}
        >
          <p style={{ color: "#9ca3af", marginBottom: "1rem" }}>
            Silakan login untuk memberikan komentar
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div
          style={{ textAlign: "center", padding: "3rem 0", color: "#6b7280" }}
        >
          Loading comments...
        </div>
      ) : threads.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem 0" }}>
          <p style={{ color: "#6b7280", fontSize: "1rem" }}>
            Belum ada komentar. Jadilah yang pertama!
          </p>
        </div>
      ) : (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          {threads.map((thread) => (
            <div
              key={thread.id}
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "12px",
                padding: isMobile ? "1.25rem" : "1.5rem",
                border: "1px solid #2a2a2a",
              }}
            >
              {/* Main Comment */}
              <div style={{ display: "flex", gap: "1rem" }}>
                {/* Avatar */}
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    backgroundColor: "#8B6F47",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: "600",
                    fontSize: "1.1rem",
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  {thread.user.avatar ? (
                    <img
                      src={thread.user.avatar}
                      alt={thread.user.username}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    thread.user.username.charAt(0).toUpperCase()
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "0.5rem",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <h4
                        style={{
                          color: "#fff",
                          fontSize: "1rem",
                          fontWeight: "700",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {thread.user.username}
                      </h4>
                      <span style={{ color: "#6b7280", fontSize: "0.85rem" }}>
                        {formatTimeAgo(thread.createdAt)}
                      </span>
                    </div>

                    {/* Actions for comment owner */}
                    {user?.id === thread.user.id && editingId !== thread.id && (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          onClick={() => startEdit(thread)}
                          style={{
                            padding: "0.375rem 0.75rem",
                            backgroundColor: "transparent",
                            border: "1px solid #2a2a2a",
                            borderRadius: "6px",
                            color: "#9ca3af",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = "#8B6F47";
                            e.currentTarget.style.color = "#8B6F47";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "#2a2a2a";
                            e.currentTarget.style.color = "#9ca3af";
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteComment(thread.id)}
                          style={{
                            padding: "0.375rem 0.75rem",
                            backgroundColor: "transparent",
                            border: "1px solid #2a2a2a",
                            borderRadius: "6px",
                            color: "#9ca3af",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = "#ef4444";
                            e.currentTarget.style.color = "#ef4444";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "#2a2a2a";
                            e.currentTarget.style.color = "#9ca3af";
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Comment Content or Edit Form */}
                  {editingId === thread.id ? (
                    <div style={{ marginTop: "0.75rem" }}>
                      <textarea
                        value={editingComment}
                        onChange={(e) => setEditingComment(e.target.value)}
                        rows={3}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          backgroundColor: "#0a0a0a",
                          border: "1px solid #2a2a2a",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "0.9rem",
                          resize: "vertical",
                          outline: "none",
                          fontFamily: "inherit",
                          marginBottom: "0.75rem",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#8B6F47";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#2a2a2a";
                        }}
                      />
                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          justifyContent: "flex-end",
                        }}
                      >
                        <button
                          onClick={cancelEdit}
                          style={{
                            padding: "0.5rem 1rem",
                            backgroundColor: "transparent",
                            border: "1px solid #2a2a2a",
                            borderRadius: "6px",
                            color: "#9ca3af",
                            fontSize: "0.85rem",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = "#6b7280";
                            e.currentTarget.style.color = "#d1d5db";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "#2a2a2a";
                            e.currentTarget.style.color = "#9ca3af";
                          }}
                        >
                          Batal
                        </button>
                        <button
                          onClick={() => handleUpdateComment(thread.id)}
                          disabled={!editingComment.trim() || submitting}
                          style={{
                            padding: "0.5rem 1rem",
                            backgroundColor:
                              !editingComment.trim() || submitting
                                ? "#2a2a2a"
                                : "#8B6F47",
                            border: "none",
                            borderRadius: "6px",
                            color: "#fff",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            cursor:
                              !editingComment.trim() || submitting
                                ? "not-allowed"
                                : "pointer",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (editingComment.trim() && !submitting) {
                              e.currentTarget.style.backgroundColor = "#6d5638";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (editingComment.trim() && !submitting) {
                              e.currentTarget.style.backgroundColor = "#8B6F47";
                            }
                          }}
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p
                        style={{
                          color: "#d1d5db",
                          fontSize: "0.95rem",
                          lineHeight: "1.6",
                          marginTop: "0.5rem",
                          wordBreak: "break-word",
                        }}
                      >
                        {thread.comment}
                      </p>

                      {/* Reply Button */}
                      {user && user.id !== thread.user.id && (
                        <button
                          onClick={() => toggleReply(thread.id)}
                          style={{
                            marginTop: "0.75rem",
                            padding: "0.4rem 1rem",
                            backgroundColor:
                              replyToId === thread.id
                                ? "#8B6F47"
                                : "transparent",
                            border: `1px solid ${
                              replyToId === thread.id ? "#8B6F47" : "#2a2a2a"
                            }`,
                            borderRadius: "6px",
                            color: replyToId === thread.id ? "#fff" : "#9ca3af",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (replyToId !== thread.id) {
                              e.currentTarget.style.borderColor = "#8B6F47";
                              e.currentTarget.style.color = "#8B6F47";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (replyToId !== thread.id) {
                              e.currentTarget.style.borderColor = "#2a2a2a";
                              e.currentTarget.style.color = "#9ca3af";
                            }
                          }}
                        >
                          {replyToId === thread.id ? "Batal" : "Balas"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>{" "}
              {/* Reply Input Form */}
              {user && replyToId === thread.id && (
                <div
                  style={{
                    marginTop: "1.5rem",
                    paddingTop: "1.5rem",
                    borderTop: "1px solid #2a2a2a",
                  }}
                >
                  <div style={{ display: "flex", gap: "1rem" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "#8B6F47",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontWeight: "600",
                        fontSize: "0.95rem",
                        flexShrink: 0,
                        overflow: "hidden",
                      }}
                    >
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.username || "User"}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        user.username?.charAt(0).toUpperCase() || "U"
                      )}
                    </div>

                    <div style={{ flex: 1 }}>
                      <textarea
                        value={replyInputs[thread.user.username] || ""}
                        onChange={(e) =>
                          setReplyInputs({
                            ...replyInputs,
                            [thread.user.username]: e.target.value,
                          })
                        }
                        placeholder={`Balas ke ${thread.user.username}...`}
                        rows={3}
                        style={{
                          width: "100%",
                          padding: "0.75rem",
                          backgroundColor: "#0a0a0a",
                          border: "1px solid #2a2a2a",
                          borderRadius: "8px",
                          color: "#fff",
                          fontSize: "0.9rem",
                          resize: "vertical",
                          outline: "none",
                          fontFamily: "inherit",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#8B6F47";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#2a2a2a";
                        }}
                      />

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "flex-end",
                          marginTop: "0.75rem",
                        }}
                      >
                        <button
                          onClick={() =>
                            handleSubmitReply(thread.user.username, thread.id)
                          }
                          disabled={
                            !replyInputs[thread.user.username]?.trim() ||
                            submitting
                          }
                          style={{
                            padding: "0.625rem 1.5rem",
                            backgroundColor:
                              !replyInputs[thread.user.username]?.trim() ||
                              submitting
                                ? "#2a2a2a"
                                : "#8B6F47",
                            border: "none",
                            borderRadius: "8px",
                            color: "#fff",
                            fontSize: "0.9rem",
                            fontWeight: "600",
                            cursor:
                              !replyInputs[thread.user.username]?.trim() ||
                              submitting
                                ? "not-allowed"
                                : "pointer",
                            transition: "background-color 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (
                              replyInputs[thread.user.username]?.trim() &&
                              !submitting
                            ) {
                              e.currentTarget.style.backgroundColor = "#6d5638";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (
                              replyInputs[thread.user.username]?.trim() &&
                              !submitting
                            ) {
                              e.currentTarget.style.backgroundColor = "#8B6F47";
                            }
                          }}
                        >
                          {submitting ? "Mengirim..." : "Kirim"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* Replies List */}
              {thread.replies.length > 0 && (
                <div
                  style={{
                    marginTop: "1.5rem",
                    paddingTop: "1.5rem",
                    borderTop: "1px solid #2a2a2a",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {thread.replies.map((reply) => (
                    <div
                      key={reply.id}
                      style={{ display: "flex", gap: "0.75rem" }}
                    >
                      <div
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "50%",
                          backgroundColor: "#8B6F47",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontWeight: "600",
                          fontSize: "0.95rem",
                          flexShrink: 0,
                          overflow: "hidden",
                        }}
                      >
                        {reply.user.avatar ? (
                          <img
                            src={reply.user.avatar}
                            alt={reply.user.username}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          reply.user.username.charAt(0).toUpperCase()
                        )}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <div>
                            <h5
                              style={{
                                color: "#fff",
                                fontSize: "0.95rem",
                                fontWeight: "700",
                                marginBottom: "0.25rem",
                              }}
                            >
                              {reply.user.username}
                            </h5>
                            <span
                              style={{ color: "#6b7280", fontSize: "0.8rem" }}
                            >
                              {formatTimeAgo(reply.createdAt)}
                            </span>
                          </div>

                          {user?.id === reply.user.id &&
                            editingId !== reply.id && (
                              <div style={{ display: "flex", gap: "0.25rem" }}>
                                <button
                                  onClick={() => startEdit(reply)}
                                  style={{
                                    padding: "0.25rem 0.5rem",
                                    backgroundColor: "transparent",
                                    border: "1px solid #2a2a2a",
                                    borderRadius: "4px",
                                    color: "#9ca3af",
                                    fontSize: "0.75rem",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#8B6F47";
                                    e.currentTarget.style.color = "#8B6F47";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#2a2a2a";
                                    e.currentTarget.style.color = "#9ca3af";
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteComment(reply.id)}
                                  style={{
                                    padding: "0.25rem 0.5rem",
                                    backgroundColor: "transparent",
                                    border: "1px solid #2a2a2a",
                                    borderRadius: "4px",
                                    color: "#9ca3af",
                                    fontSize: "0.75rem",
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#ef4444";
                                    e.currentTarget.style.color = "#ef4444";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor =
                                      "#2a2a2a";
                                    e.currentTarget.style.color = "#9ca3af";
                                  }}
                                >
                                  Hapus
                                </button>
                              </div>
                            )}
                        </div>

                        {/* Reply Content or Edit Form */}
                        {editingId === reply.id ? (
                          <div style={{ marginTop: "0.5rem" }}>
                            <textarea
                              value={editingComment}
                              onChange={(e) =>
                                setEditingComment(e.target.value)
                              }
                              rows={2}
                              style={{
                                width: "100%",
                                padding: "0.5rem",
                                backgroundColor: "#0a0a0a",
                                border: "1px solid #2a2a2a",
                                borderRadius: "6px",
                                color: "#fff",
                                fontSize: "0.85rem",
                                resize: "vertical",
                                outline: "none",
                                fontFamily: "inherit",
                                marginBottom: "0.5rem",
                              }}
                              onFocus={(e) => {
                                e.currentTarget.style.borderColor = "#8B6F47";
                              }}
                              onBlur={(e) => {
                                e.currentTarget.style.borderColor = "#2a2a2a";
                              }}
                            />
                            <div
                              style={{
                                display: "flex",
                                gap: "0.375rem",
                                justifyContent: "flex-end",
                              }}
                            >
                              <button
                                onClick={cancelEdit}
                                style={{
                                  padding: "0.375rem 0.75rem",
                                  backgroundColor: "transparent",
                                  border: "1px solid #2a2a2a",
                                  borderRadius: "4px",
                                  color: "#9ca3af",
                                  fontSize: "0.75rem",
                                  cursor: "pointer",
                                }}
                              >
                                Batal
                              </button>
                              <button
                                onClick={() => handleUpdateComment(reply.id)}
                                disabled={!editingComment.trim() || submitting}
                                style={{
                                  padding: "0.375rem 0.75rem",
                                  backgroundColor:
                                    !editingComment.trim() || submitting
                                      ? "#2a2a2a"
                                      : "#8B6F47",
                                  border: "none",
                                  borderRadius: "4px",
                                  color: "#fff",
                                  fontSize: "0.75rem",
                                  fontWeight: "600",
                                  cursor:
                                    !editingComment.trim() || submitting
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                Simpan
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p
                            style={{
                              color: "#d1d5db",
                              fontSize: "0.9rem",
                              lineHeight: "1.6",
                              wordBreak: "break-word",
                            }}
                          >
                            {reply.comment
                              .replace(/\[PARENT:.*?\]/, "")
                              .replace(`@${thread.user.username} `, "")}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
