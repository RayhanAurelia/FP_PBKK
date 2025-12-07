import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";

interface Ingredient {
  id?: string;
  name: string;
}

interface Instruction {
  id?: string;
  stepNumber: number;
  instruction: string;
}

interface Recipe {
  id: string;
  title: string;
  description: string;
  cookingTime: number;
  servings: number;
  difficulty: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  images: { id: string; imageUrl: string }[];
  author: { id: string };
}

export default function EditRecipe() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    cookingTime: "",
    servings: "",
    difficulty: "EASY",
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: "" }]);

  const [instructions, setInstructions] = useState<Instruction[]>([
    { stepNumber: 1, instruction: "" },
  ]);

  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (id && user) {
      fetchRecipe();
    }
  }, [id, user]);

  const fetchRecipe = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/recipes/${id}`);
      const recipeData = response.data;

      // Check if user is the author
      if (recipeData.author.id !== user?.id) {
        router.push(`/recipes/${id}`);
        return;
      }

      setRecipe(recipeData);
      setFormData({
        title: recipeData.title,
        description: recipeData.description,
        cookingTime: recipeData.cookingTime.toString(),
        servings: recipeData.servings.toString(),
        difficulty: recipeData.difficulty.toUpperCase(),
      });
      setIngredients(
        recipeData.ingredients.length > 0
          ? recipeData.ingredients.map((ing: any) => ({
              name: ing.name,
            }))
          : [{ name: "" }]
      );
      setInstructions(
        recipeData.instructions.length > 0
          ? recipeData.instructions.map((inst: any) => ({
              stepNumber: inst.stepNumber,
              instruction: inst.description || "",
            }))
          : [{ stepNumber: 1, instruction: "" }]
      );
    } catch (error) {
      console.error("Failed to fetch recipe:", error);
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { name: "" }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (
    index: number,
    field: keyof Ingredient,
    value: string
  ) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const handleAddInstruction = () => {
    setInstructions([
      ...instructions,
      { stepNumber: instructions.length + 1, instruction: "" },
    ]);
  };

  const handleRemoveInstruction = (index: number) => {
    const newInstructions = instructions
      .filter((_, i) => i !== index)
      .map((inst, i) => ({ ...inst, stepNumber: i + 1 }));
    setInstructions(newInstructions);
  };

  const handleInstructionChange = (index: number, value: string) => {
    const newInstructions = [...instructions];
    newInstructions[index].instruction = value;
    setInstructions(newInstructions);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewImages(Array.from(e.target.files));
    }
  };

  const handleDeleteExistingImage = (imageId: string) => {
    setImagesToDelete([...imagesToDelete, imageId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Update recipe
      const recipeData = {
        ...formData,
        cookingTime: Number(formData.cookingTime),
        servings: Number(formData.servings),
        ingredients: ingredients
          .filter((ing) => ing.name.trim())
          .map((ing) => ({
            name: ing.name,
          })),
        instructions: instructions
          .filter((inst) => inst.instruction.trim())
          .map((inst) => ({
            stepNumber: inst.stepNumber,
            description: inst.instruction,
          })),
      };

      await api.patch(`/recipes/${id}`, recipeData);

      // Delete marked images
      for (const imageId of imagesToDelete) {
        try {
          await api.delete(`/upload/images/${imageId}`);
        } catch (error) {
          console.error("Failed to delete image:", error);
        }
      }

      // Upload new images
      if (newImages.length > 0) {
        for (const image of newImages) {
          const imageForm = new FormData();
          imageForm.append("image", image);

          try {
            await api.post(`/upload/recipes/${id}/image`, imageForm, {
              headers: { "Content-Type": "multipart/form-data" },
            });
          } catch (error) {
            console.error("Failed to upload image:", error);
          }
        }
      }

      router.push(`/recipes/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update recipe");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#1a1a1a",
        }}
      >
        <div className="spinner" />
      </div>
    );
  }

  if (!user || !recipe) {
    return null;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1a1a1a",
        padding: "2rem",
      }}
    >
      {/* Header with Logo */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          maxWidth: "1200px",
          margin: "0 auto 2rem",
        }}
      >
        <Link href="/dashboard" style={{ textDecoration: "none" }}>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: "500",
              color: "#E50914",
              letterSpacing: "0.1em",
              fontFamily: "'Bebas Neue', 'Impact', 'Arial Black', sans-serif",
              textShadow: "3px 3px 6px rgba(0, 0, 0, 0.5)",
              margin: 0,
              transition: "opacity 0.3s ease",
              display: "inline-block",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.opacity = "0.8";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.opacity = "1";
            }}
          >
            {"JajalRecipes".split("").map((char, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  transform: `translateY(${
                    Math.sin((i / 11) * Math.PI) * -8
                  }px)`,
                }}
              >
                {char}
              </span>
            ))}
          </h1>
        </Link>
        <button
          onClick={() => router.push(`/recipes/${id}`)}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#b20710";
            e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#E50914";
            e.currentTarget.style.transform = "translateY(0)";
          }}
          style={{
            padding: "0.75rem 1.5rem",
            backgroundColor: "#E50914",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            transition: "all 0.3s ease",
          }}
        >
          Back to Recipe
        </button>
      </div>

      {/* Main Content */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <h2
          style={{
            fontSize: "2.5rem",
            fontWeight: "700",
            color: "#fff",
            marginBottom: "2rem",
          }}
        >
          Edit Resep
        </h2>

        {error && (
          <div
            style={{
              backgroundColor: "rgba(229, 9, 20, 0.1)",
              border: "1px solid #E50914",
              color: "#E50914",
              padding: "1rem",
              borderRadius: "12px",
              marginBottom: "2rem",
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: "#000",
            borderRadius: "24px",
            padding: "3rem",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "3rem",
          }}
        >
          {/* Left Column - Basic Info */}
          <div>
            <div
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "16px",
                padding: "2rem",
                marginBottom: "2rem",
                border: "2px solid #E50914",
              }}
            >
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "700",
                  color: "#fff",
                  marginBottom: "1.5rem",
                }}
              >
                Edit Data Resep!
              </h3>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Title <span style={{ color: "#E50914" }}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    backgroundColor: "#000",
                    color: "#fff",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Description <span style={{ color: "#E50914" }}>*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    backgroundColor: "#000",
                    color: "#fff",
                    resize: "vertical",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Cooking Time (minutes){" "}
                  <span style={{ color: "#E50914" }}>*</span>
                </label>
                <input
                  type="number"
                  name="cookingTime"
                  value={formData.cookingTime}
                  onChange={handleChange}
                  required
                  min="1"
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    backgroundColor: "#000",
                    color: "#fff",
                  }}
                />
              </div>

              <div style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Servings <span style={{ color: "#E50914" }}>*</span>
                </label>
                <input
                  type="number"
                  name="servings"
                  value={formData.servings}
                  onChange={handleChange}
                  required
                  min="1"
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    backgroundColor: "#000",
                    color: "#fff",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Difficulty (Select){" "}
                  <span style={{ color: "#E50914" }}>*</span>
                </label>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  {["EASY", "MEDIUM", "HARD"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, difficulty: level })
                      }
                      onMouseEnter={(e) => {
                        if (formData.difficulty !== level) {
                          e.currentTarget.style.backgroundColor =
                            level === "EASY"
                              ? "#66bb6a"
                              : level === "MEDIUM"
                              ? "#ffa726"
                              : "#ef5350";
                          e.currentTarget.style.color = "#fff";
                          e.currentTarget.style.transform = "scale(1.05)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (formData.difficulty !== level) {
                          e.currentTarget.style.backgroundColor = "#2a2a2a";
                          e.currentTarget.style.color = "#999";
                          e.currentTarget.style.transform = "scale(1)";
                        }
                      }}
                      style={{
                        flex: 1,
                        padding: "0.75rem",
                        border:
                          formData.difficulty === level
                            ? "2px solid"
                            : "1px solid #333",
                        borderColor:
                          formData.difficulty === level
                            ? level === "EASY"
                              ? "#4caf50"
                              : level === "MEDIUM"
                              ? "#ff9800"
                              : "#E50914"
                            : "#333",
                        borderRadius: "20px",
                        fontWeight: "600",
                        fontSize: "0.95rem",
                        cursor: "pointer",
                        backgroundColor:
                          formData.difficulty === level
                            ? level === "EASY"
                              ? "#4caf50"
                              : level === "MEDIUM"
                              ? "#ff9800"
                              : "#E50914"
                            : "#2a2a2a",
                        color: formData.difficulty === level ? "#fff" : "#999",
                        transition: "all 0.3s ease",
                      }}
                    >
                      {level.charAt(0) + level.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Images Section */}
            <div
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "16px",
                padding: "2rem",
                border: "2px solid #E50914",
              }}
            >
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "700",
                  color: "#fff",
                  marginBottom: "1.5rem",
                }}
              >
                Gambar Resep
              </h3>

              {/* Existing Images */}
              {recipe.images && recipe.images.length > 0 && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <label
                    style={{
                      display: "block",
                      color: "#fff",
                      fontWeight: "600",
                      marginBottom: "0.75rem",
                      fontSize: "0.95rem",
                    }}
                  >
                    Current Images
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "0.75rem",
                    }}
                  >
                    {recipe.images
                      .filter((img) => !imagesToDelete.includes(img.id))
                      .map((image) => (
                        <div
                          key={image.id}
                          style={{
                            position: "relative",
                            borderRadius: "8px",
                            overflow: "hidden",
                          }}
                        >
                          <img
                            src={image.imageUrl}
                            alt="Recipe"
                            style={{
                              width: "100%",
                              height: "120px",
                              objectFit: "cover",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteExistingImage(image.id)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#b20710";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor =
                                "rgba(229, 9, 20, 0.9)";
                            }}
                            style={{
                              position: "absolute",
                              top: "0.5rem",
                              right: "0.5rem",
                              backgroundColor: "rgba(229, 9, 20, 0.9)",
                              color: "#fff",
                              border: "none",
                              borderRadius: "6px",
                              padding: "0.25rem 0.5rem",
                              fontSize: "0.75rem",
                              fontWeight: "600",
                              cursor: "pointer",
                              transition: "all 0.3s ease",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* New Images */}
              <div>
                <label
                  style={{
                    display: "block",
                    color: "#fff",
                    fontWeight: "600",
                    marginBottom: "0.5rem",
                    fontSize: "0.95rem",
                  }}
                >
                  Add New Images (optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    border: "1px solid #333",
                    borderRadius: "8px",
                    fontSize: "0.95rem",
                    backgroundColor: "#000",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                />
                {newImages.length > 0 && (
                  <p
                    style={{
                      color: "#4caf50",
                      fontSize: "0.85rem",
                      marginTop: "0.5rem",
                    }}
                  >
                    ✓ {newImages.length} new image(s) selected
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Ingredients & Instructions */}
          <div>
            {/* Ingredients */}
            <div
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "16px",
                padding: "2rem",
                marginBottom: "2rem",
                border: "2px solid #E50914",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "700",
                    color: "#fff",
                  }}
                >
                  Ingredients
                </h3>
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2a2a2a";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#000",
                    border: "1px solid #E50914",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "0.9rem",
                    color: "#fff",
                    transition: "all 0.3s ease",
                  }}
                >
                  + Add Ingredient
                </button>
              </div>

              {ingredients.map((ingredient, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginBottom: "1rem",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      fontWeight: "600",
                      color: "#E50914",
                      minWidth: "20px",
                    }}
                  >
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="e.g., 2 cups flour, 1 tsp salt, 3 eggs"
                    value={ingredient.name}
                    onChange={(e) =>
                      handleIngredientChange(index, "name", e.target.value)
                    }
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      fontSize: "0.95rem",
                      backgroundColor: "#000",
                      color: "#fff",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(index)}
                    style={{
                      width: "36px",
                      height: "36px",
                      backgroundColor: "#E50914",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      cursor: "pointer",
                      fontWeight: "700",
                      fontSize: "1.2rem",
                    }}
                  >
                    −
                  </button>
                </div>
              ))}
            </div>

            {/* Instructions */}
            <div
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: "16px",
                padding: "2rem",
                border: "2px solid #E50914",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1.5rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "700",
                    color: "#fff",
                  }}
                >
                  Instructions
                </h3>
                <button
                  type="button"
                  onClick={handleAddInstruction}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2a2a2a";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#000",
                    border: "1px solid #E50914",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "0.9rem",
                    color: "#fff",
                    transition: "all 0.3s ease",
                  }}
                >
                  + Add Step
                </button>
              </div>

              {instructions.map((instruction, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginBottom: "1rem",
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      fontWeight: "600",
                      color: "#E50914",
                      minWidth: "20px",
                      marginTop: "0.75rem",
                    }}
                  >
                    {index + 1}
                  </span>
                  <textarea
                    placeholder="Step instruction"
                    value={instruction.instruction}
                    onChange={(e) =>
                      handleInstructionChange(index, e.target.value)
                    }
                    rows={2}
                    style={{
                      flex: 1,
                      padding: "0.75rem",
                      border: "1px solid #333",
                      borderRadius: "8px",
                      fontSize: "0.95rem",
                      backgroundColor: "#000",
                      color: "#fff",
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveInstruction(index)}
                    style={{
                      width: "36px",
                      height: "36px",
                      backgroundColor: "#E50914",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      cursor: "pointer",
                      fontWeight: "700",
                      fontSize: "1.2rem",
                      marginTop: "0.25rem",
                    }}
                  >
                    −
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Buttons - Full Width at Bottom */}
          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              marginTop: "1rem",
            }}
          >
            <button
              type="submit"
              disabled={submitting}
              onMouseEnter={(e) => {
                if (!submitting) {
                  e.currentTarget.style.backgroundColor = "#b20710";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 20px rgba(229, 9, 20, 0.4)";
                }
              }}
              onMouseLeave={(e) => {
                if (!submitting) {
                  e.currentTarget.style.backgroundColor = "#E50914";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
              style={{
                padding: "1rem 3rem",
                backgroundColor: submitting ? "#666" : "#E50914",
                color: "#fff",
                border: "none",
                borderRadius: "12px",
                cursor: submitting ? "not-allowed" : "pointer",
                fontWeight: "700",
                fontSize: "1.1rem",
                transition: "all 0.3s ease",
                opacity: submitting ? 0.6 : 1,
              }}
            >
              {submitting ? "Updating..." : "Update Recipe"}
            </button>
            <button
              type="button"
              onClick={() => router.push(`/recipes/${id}`)}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.15)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.05)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
              style={{
                padding: "1rem 3rem",
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                color: "#fff",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "12px",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "1.1rem",
                transition: "all 0.3s ease",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
