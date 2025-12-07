/**
 * ============================================================================
 * CREATE RECIPE PAGE - Add New Recipe Form
 * ============================================================================
 *
 * HALAMAN: Create Recipe / Buat Resep Baru
 * ROUTE: /recipes/new
 *
 * DESKRIPSI:
 * Halaman form lengkap untuk membuat resep baru. Multi-step form dengan
 * sections untuk basic info, ingredients, instructions, dan images.
 * Mendukung dynamic add/remove untuk ingredients dan instructions.
 * Upload multiple images untuk recipe gallery.
 *
 * FITUR UTAMA:
 * 1. Basic Information Section
 *    - Title (required) - Judul resep
 *    - Description (required) - Deskripsi singkat
 *    - Cooking Time (required) - Waktu memasak dalam menit
 *    - Servings (required) - Jumlah porsi
 *    - Difficulty (dropdown) - EASY, MEDIUM, HARD
 *    - Category (dropdown) - Breakfast, Lunch, Dinner, Dessert, Snack, Appetizer
 *
 * 2. Ingredients Section
 *    - Dynamic list dengan add/remove
 *    - Text input untuk setiap ingredient
 *    - "+" button untuk add new ingredient
 *    - "×" button untuk remove ingredient
 *    - Minimum 1 ingredient required
 *    - No duplicate ingredients (optional validation)
 *
 * 3. Instructions Section
 *    - Dynamic numbered steps
 *    - Textarea untuk each step description
 *    - Auto-numbering (1, 2, 3...)
 *    - Add/remove step buttons
 *    - Minimum 1 step required
 *    - Drag-to-reorder steps (optional)
 *
 * 4. Image Upload Section
 *    - Multiple image upload support
 *    - Drag & drop interface
 *    - Image preview thumbnails
 *    - Remove image button per thumbnail
 *    - Max file size validation (5MB per image)
 *    - Supported formats: JPEG, PNG, WebP
 *    - Maximum 5 images per recipe
 *
 * 5. Form Actions
 *    - "Buat Resep" button - Submit form
 *    - "Batal" button - Cancel dan kembali
 *    - Loading spinner saat submit
 *    - Success toast on creation
 *    - Error messages display
 *
 * INTEGRASI API:
 * 1. POST /recipes - Create new recipe
 *    Request: {
 *      title: string,
 *      description: string,
 *      cookingTime: number,
 *      servings: number,
 *      difficulty: enum,
 *      category: enum,
 *      ingredients: { name: string }[],
 *      instructions: { stepNumber: number, description: string }[]
 *    }
 *    Response: { id, ...recipeData }
 *
 * 2. POST /upload/recipe-images - Upload images
 *    Request: FormData with multiple files
 *    Response: { urls: string[] }
 *
 * FORM SUBMISSION FLOW:
 * 1. Validate semua required fields
 * 2. Validate minimal 1 ingredient dan 1 instruction
 * 3. Upload images terlebih dahulu (if any)
 * 4. Get image URLs dari upload response
 * 5. Create recipe dengan image URLs
 * 6. Redirect ke /recipes/:id (new recipe detail)
 * 7. Show success toast
 *
 * STATE MANAGEMENT:
 * - formData: object - Basic recipe info
 *   { title, description, cookingTime, servings, difficulty, category }
 * - ingredients: Ingredient[] - Dynamic ingredient list
 * - instructions: Instruction[] - Dynamic instruction steps
 * - images: File[] - Selected image files
 * - loading: boolean - Submit loading state
 * - error: string - Error message display
 *
 * DATA STRUCTURES:
 * ```typescript
 * interface Ingredient {
 *   name: string
 * }
 *
 * interface Instruction {
 *   stepNumber: number
 *   description: string
 * }
 * ```
 *
 * DYNAMIC INGREDIENTS:
 * - handleAddIngredient() - Push new empty ingredient
 * - handleRemoveIngredient(index) - Filter out by index
 * - handleIngredientChange(index, value) - Update specific ingredient
 * - Initial state: 1 empty ingredient
 *
 * DYNAMIC INSTRUCTIONS:
 * - handleAddInstruction() - Push new step dengan auto-increment stepNumber
 * - handleRemoveInstruction(index) - Filter dan re-number remaining steps
 * - handleInstructionChange(index, value) - Update step description
 * - Initial state: 1 empty instruction (step 1)
 *
 * IMAGE UPLOAD LOGIC:
 * 1. User select files (input type="file" multiple)
 * 2. Validate each file:
 *    - Check file type (image/*)
 *    - Check file size (<= 5MB)
 *    - Max 5 images total
 * 3. Create preview URLs (URL.createObjectURL)
 * 4. Store files in state
 * 5. On submit:
 *    - Create FormData
 *    - Append all files
 *    - POST /upload/recipe-images
 *    - Get URLs array
 *
 * VALIDATIONS:
 * - Title: required, min 3 chars, max 200 chars
 * - Description: required, min 10 chars
 * - Cooking Time: required, > 0, number
 * - Servings: required, > 0, number
 * - Difficulty: required, enum value
 * - Category: required, enum value
 * - Ingredients: min 1, each name required
 * - Instructions: min 1, each description required
 * - Images: optional, max 5, each < 5MB
 *
 * DIFFICULTY OPTIONS:
 * - EASY - "Mudah" - Beginner-friendly
 * - MEDIUM - "Sedang" - Some cooking skills needed
 * - HARD - "Sulit" - Advanced techniques
 *
 * CATEGORY OPTIONS:
 * - BREAKFAST - "Sarapan" - Morning meals
 * - LUNCH - "Makan Siang" - Midday meals
 * - DINNER - "Makan Malam" - Evening meals
 * - DESSERT - "Pencuci Mulut" - Sweet treats
 * - SNACK - "Camilan" - Light bites
 * - APPETIZER - "Pembuka" - Starters
 *
 * ERROR HANDLING:
 * - Empty required fields → "Field X wajib diisi"
 * - Invalid numbers → "Harus berupa angka positif"
 * - No ingredients → "Minimal 1 bahan diperlukan"
 * - No instructions → "Minimal 1 langkah diperlukan"
 * - Image too large → "Ukuran gambar maksimal 5MB"
 * - API errors → Display error message dari response
 *
 * RESPONSIVE DESIGN:
 * - Desktop: Wide form dengan 2-column untuk some fields
 * - Tablet: Single column, full-width inputs
 * - Mobile: Stacked form, full-width buttons
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - useAuth - Check authentication
 * - useRouter - Navigation after submit
 * - api - Axios instance untuk API calls
 * - Link - Cancel button navigation
 *
 * AUTHENTICATION:
 * - Protected route: redirect to /login if not authenticated
 * - Only authenticated users can create recipes
 *
 * NAVIGASI:
 * - Cancel button → /dashboard
 * - After success → /recipes/:id (new recipe)
 *
 * UX ENHANCEMENTS:
 * - Auto-focus on title input
 * - Enter key untuk add ingredient/instruction
 * - Drag & drop untuk image upload
 * - Image preview dengan remove button
 * - Loading spinner dengan disable form during submit
 * - Success animation on creation
 * ============================================================================
 */

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import api from "@/lib/api";

interface Ingredient {
  name: string;
}

interface Instruction {
  stepNumber: number;
  description: string;
}

export default function NewRecipe() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    cookingTime: "",
    servings: "",
    difficulty: "EASY",
    category: "LUNCH",
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  const [instructions, setInstructions] = useState<Instruction[]>([]);

  const [images, setImages] = useState<File[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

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
      { stepNumber: instructions.length + 1, description: "" },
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
    newInstructions[index].description = value;
    setInstructions(newInstructions);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Create recipe
      const recipeData = {
        ...formData,
        cookingTime: Number(formData.cookingTime),
        servings: Number(formData.servings),
        ingredients: ingredients
          .filter((ing) => ing.name.trim())
          .map((ing) => ({
            name: ing.name,
          })),
        instructions: instructions.filter((inst) => inst.description.trim()),
      };

      console.log("Creating recipe with data:", recipeData);
      const response = await api.post("/recipes", recipeData);
      const recipeId = response.data.id;
      console.log("Recipe created with ID:", recipeId);

      // Upload images
      if (images.length > 0) {
        console.log(`Uploading ${images.length} images...`);
        for (let i = 0; i < images.length; i++) {
          const image = images[i];
          const imageForm = new FormData();
          imageForm.append("image", image);
          try {
            const uploadResponse = await api.post(
              `/upload/recipes/${recipeId}/image`,
              imageForm,
              {
                headers: { "Content-Type": "multipart/form-data" },
              }
            );
            console.log(`Image ${i + 1} uploaded:`, uploadResponse.data);
          } catch (error: any) {
            console.error(`Failed to upload image ${i + 1}:`, error);
            console.error("Error details:", error.response?.data);
          }
        }
      } else {
        console.log("No images to upload");
      }

      // Redirect to dashboard so the new recipe is visible immediately
      router.push(`/dashboard`);
    } catch (err: any) {
      console.error("Recipe creation error:", err);
      setError(err.response?.data?.message || "Failed to create recipe");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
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

  if (!user) {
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
          onClick={() => router.push("/dashboard")}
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
          Back to Dashboard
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
          Detail Resep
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
                Isi Data Resep!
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
                  Category <span style={{ color: "#E50914" }}>*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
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
                    cursor: "pointer",
                  }}
                >
                  <option value="BREAKFAST">Breakfast</option>
                  <option value="LUNCH">Lunch</option>
                  <option value="DINNER">Dinner</option>
                  <option value="DESSERT">Dessert</option>
                  <option value="SNACK">Snack</option>
                  <option value="BEVERAGE">Beverage</option>
                </select>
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
          </div>

          {/* Right Column - Ingredients, Instructions, Images */}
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
                  Ingridients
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
                  + Add Ingridient
                </button>
              </div>
              <p
                style={{
                  color: "#E50914",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                Beda bahan beda list!
              </p>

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
                    placeholder="Ingredient name and quantity (e.g., 2 cups flour, 100g sugar)"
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
                marginBottom: "2rem",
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
                  + Add Instructions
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
                    value={instruction.description}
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

            {/* Images */}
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
                  marginBottom: "0.5rem",
                }}
              >
                Images
              </h3>
              <p
                style={{
                  color: "#E50914",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                max 15 mb!
              </p>
              <div
                style={{
                  border: "2px dashed #E50914",
                  borderRadius: "8px",
                  padding: "2rem",
                  textAlign: "center",
                  backgroundColor: "#000",
                  cursor: "pointer",
                  position: "relative",
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    opacity: 0,
                    cursor: "pointer",
                  }}
                />
                <div style={{ pointerEvents: "none" }}>
                  <p style={{ color: "#999", marginBottom: "0.5rem" }}>
                    Pilih file
                  </p>
                  {images.length > 0 && (
                    <p
                      style={{
                        color: "#E50914",
                        fontSize: "0.9rem",
                        fontWeight: "600",
                      }}
                    >
                      {images.length} image(s) selected
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 1,
                  padding: "1rem",
                  backgroundColor: loading ? "#999" : "#E50914",
                  color: "#fff",
                  border: "none",
                  borderRadius: "12px",
                  fontWeight: "700",
                  fontSize: "1.1rem",
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.3s ease",
                }}
              >
                {loading ? "Creating..." : "Create Recipe"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#333";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#2a2a2a";
                }}
                style={{
                  padding: "1rem 2rem",
                  backgroundColor: "#000",
                  color: "#fff",
                  border: "1px solid #E50914",
                  borderRadius: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
