/**
 * ============================================================================
 * REGISTER PAGE - User Registration Page
 * ============================================================================
 *
 * HALAMAN: Register / Daftar
 * ROUTE: /register
 *
 * DESKRIPSI:
 * Halaman pendaftaran pengguna baru untuk sistem JajalRecipes.
 * Menyediakan form registrasi lengkap dengan validasi real-time,
 * password strength indicator, dan user-friendly error messages.
 *
 * FITUR UTAMA:
 * 1. Registration Form
 *    - Username input dengan format validation
 *    - Email input dengan format validation
 *    - Password dengan toggle show/hide
 *    - Confirm password dengan match validation
 *    - Submit button dengan loading state
 *
 * 2. Password Strength Indicator
 *    - Visual progress bar dengan 3 levels
 *    - Weak (merah): hanya panjang >= 8
 *    - Medium (kuning): panjang + uppercase
 *    - Strong (hijau): panjang + uppercase + special char
 *    - Real-time update saat user mengetik
 *
 * 3. Form Validation
 *    - Username: alphanumeric + underscore only (no spaces)
 *    - Email: valid email format (HTML5)
 *    - Password: min 8 char, 1 uppercase, 1 special char
 *    - Confirm password: must match password
 *    - Real-time error feedback
 *
 * 4. Responsive Design
 *    - Desktop: Split screen (image + form)
 *    - Tablet: Stacked layout dengan image kecil
 *    - Mobile: Form only dengan logo di atas
 *
 * 5. Visual Feedback
 *    - Toast notifications untuk errors
 *    - Loading spinner saat submit
 *    - Password visibility toggle icons
 *    - Animated logo text
 *
 * INTEGRASI API:
 * - POST /auth/register - Registrasi user baru
 *   Request: { username, email, password }
 *   Response: { accessToken, refreshToken, user }
 *
 * REGISTRATION FLOW:
 * 1. User mengisi form (username, email, password, confirm)
 * 2. Frontend validation:
 *    - Username format (no spaces, alphanumeric + underscore)
 *    - Password requirements (length, uppercase, special char)
 *    - Password match confirmation
 * 3. Submit → call register() dari AuthContext
 * 4. Backend validation:
 *    - Email unique check
 *    - Username unique check
 * 5. Jika berhasil: auto-login, redirect ke homepage (/)
 * 6. Jika gagal: tampilkan error toast
 *
 * STATE MANAGEMENT:
 * - formData: object - Username, email, password, confirmPassword
 * - error: string - Main error message display
 * - loading: boolean - Loading state saat submit
 * - showPassword: boolean - Toggle password visibility
 * - showConfirmPassword: boolean - Toggle confirm password visibility
 * - showToast: boolean - Control toast visibility
 * - toastMessage: string - Error message untuk toast
 *
 * VALIDASI CLIENT-SIDE:
 * 1. Username:
 *    - Regex: /^[a-zA-Z0-9_]+$/
 *    - Error: "Username can only contain letters, numbers, and underscores"
 *
 * 2. Password:
 *    - Must contain uppercase: /[A-Z]/
 *    - Must contain special char: /[!@#$%^&*(),.?":{}|<>]/
 *    - Min length 8 (backend validation)
 *
 * 3. Confirm Password:
 *    - Must match password exactly
 *    - Error: "Passwords do not match"
 *
 * PASSWORD STRENGTH LOGIC:
 * ```javascript
 * strength = 0
 * if (length >= 8) strength++          // Base requirement
 * if (has uppercase) strength++        // Medium level
 * if (has special char) strength++     // Strong level
 *
 * Colors:
 * - strength 1 (weak): #ff4444 (red)
 * - strength 2 (medium): #ffaa00 (orange)
 * - strength 3 (strong): #00cc66 (green)
 * ```
 *
 * RESPONSIVE BEHAVIOR:
 * - Desktop (>1024px):
 *   - Split screen: 40% image, 60% form
 *   - Image height: 800px
 * - Tablet (768-1024px):
 *   - Stacked: image atas (400px), form bawah
 * - Mobile (<768px):
 *   - Form only
 *   - Logo di kanan atas
 *   - Full width input fields
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - Toast - Error notifications
 * - useAuth hook - Registration dan auto-login
 * - useRouter - Navigation setelah register
 * - useIsMobile, useIsTablet - Responsive detection
 * - Link - Client-side navigation
 *
 * NAVIGASI:
 * - Logo (kanan atas) → Link ke homepage (/)
 * - "Sudah punya akun?" → Link ke /login
 * - Setelah register sukses → Auto-login → Redirect ke /
 *
 * ERROR MESSAGES:
 * - "Username can only contain letters, numbers, and underscores"
 * - "Password must contain at least one uppercase letter"
 * - "Password must contain at least one special character"
 * - "Passwords do not match"
 * - API errors: "Email already registered", "Username already taken"
 *
 * ACCESSIBILITY:
 * - Semantic HTML form elements
 * - Label dengan htmlFor untuk screen readers
 * - Keyboard navigation support
 * - Focus visible states
 * - Error messages clearly associated
 * ============================================================================
 */

import React, { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import Link from "next/link";
import Toast from "@/components/Toast";
import { useIsMobile, useIsTablet } from "@/hooks/useMediaQuery";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { register } = useAuth();
  const router = useRouter();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const showErrorToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
  };

  // Password strength calculation
  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const getStrengthLabel = () => {
    if (formData.password.length === 0) return "";
    if (passwordStrength === 1) return "weak";
    if (passwordStrength === 2) return "medium";
    return "strong";
  };

  const getStrengthColor = () => {
    if (passwordStrength === 1) return "#ff4444";
    if (passwordStrength === 2) return "#ffaa00";
    return "#00cc66";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate username format
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      showErrorToast(
        "Username can only contain letters, numbers, and underscores (no spaces allowed)"
      );
      return;
    }

    // Validate password requirements
    if (!/[A-Z]/.test(formData.password)) {
      setError("Password must contain at least one uppercase letter");
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
      setError(
        "Password must contain at least one special character (!, @, #, etc.)"
      );
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      await register(registerData);
      router.push("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <>
      {showToast && (
        <Toast
          message={toastMessage}
          type="error"
          onClose={() => setShowToast(false)}
        />
      )}
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#000",
          display: "flex",
          padding: isMobile ? "1rem" : "2rem",
          overflow: "auto",
        }}
      >
        {/* Logo - Top Right */}
        <Link
          href="/"
          style={{
            position: "absolute",
            top: isMobile ? "1rem" : "2rem",
            right: isMobile ? "1rem" : "2rem",
            zIndex: 20,
            textDecoration: "none",
          }}
        >
          <h1
            style={{
              fontSize: isMobile ? "1.2rem" : "1.8rem",
              fontWeight: "500",
              color: "#E50914",
              letterSpacing: "0.1em",
              fontFamily: "'Bebas Neue', 'Impact', 'Arial Black', sans-serif",
              textShadow: "3px 3px 6px rgba(0, 0, 0, 0.5)",
              margin: 0,
              transition: "opacity 0.3s ease",
              display: "inline-block",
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

        {/* Main Container */}
        <div
          style={{
            display: "flex",
            flexDirection: isMobile || isTablet ? "column" : "row",
            width: "100%",
            maxWidth: isMobile ? "100%" : "1400px",
            margin: "auto",
            gap: isMobile ? "2rem" : "3rem",
            alignItems: "center",
          }}
        >
          {/* Left Side - Image */}
          {!isMobile && (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: "600px",
                  height: "650px",
                  borderRadius: "24px",
                  backgroundImage: "url('/images/register-page.jpg')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  boxShadow: "0 20px 60px rgba(229, 9, 20, 0.3)",
                }}
              ></div>
            </div>
          )}

          {/* Right Side - Form */}
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: isMobile ? "1rem" : "2rem",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: isMobile ? "100%" : "450px",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
                <h1
                  style={{
                    fontSize: isMobile ? "2rem" : "3rem",
                    fontWeight: "bold",
                    marginBottom: "0.75rem",
                    color: "#E50914",
                  }}
                >
                  Sign Up
                </h1>
                <p
                  style={{
                    fontSize: isMobile ? "1rem" : "1.1rem",
                    color: "#b3b3b3",
                  }}
                >
                  Join JajalRecipes today
                </p>
              </div>

              {error && (
                <div
                  style={{
                    backgroundColor: "rgba(229, 9, 20, 0.1)",
                    border: "1px solid #E50914",
                    color: "#E50914",
                    padding: "1rem",
                    borderRadius: "8px",
                    marginBottom: "1.5rem",
                    textAlign: "center",
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: "1.25rem" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      fontSize: "1rem",
                      color: "#fff",
                      fontWeight: "500",
                    }}
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    required
                    style={{
                      width: "100%",
                      padding: isMobile ? "0.75rem" : "1rem",
                      fontSize: isMobile ? "0.9rem" : "1rem",
                      backgroundColor: "#000",
                      border: "2px solid #000000",
                      borderRadius: "8px",
                      color: "#fff",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "#E50914";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "#3a3a3a";
                    }}
                  />
                </div>

                <div style={{ marginBottom: "1.25rem" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      fontSize: "1rem",
                      color: "#fff",
                      fontWeight: "500",
                    }}
                  >
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Choose a username"
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[a-zA-Z0-9_]+"
                    title="Username can only contain letters, numbers, and underscores"
                    style={{
                      width: "100%",
                      padding: isMobile ? "0.75rem" : "1rem",
                      fontSize: isMobile ? "0.9rem" : "1rem",
                      backgroundColor: "#000",
                      border: "2px solid #000000",
                      borderRadius: "8px",
                      color: "#fff",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "#E50914";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "#3a3a3a";
                    }}
                  />
                </div>

                <div style={{ marginBottom: "1.25rem" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      fontSize: "1rem",
                      color: "#fff",
                      fontWeight: "500",
                    }}
                  >
                    Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      required
                      minLength={8}
                      style={{
                        width: "100%",
                        padding: isMobile ? "0.75rem" : "1rem",
                        paddingRight: "3rem",
                        fontSize: isMobile ? "0.9rem" : "1rem",
                        backgroundColor: "#000",
                        border: "2px solid #000000",
                        borderRadius: "8px",
                        color: "#fff",
                        outline: "none",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#E50914";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#3a3a3a";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "1rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#b3b3b3",
                        fontSize: "1.2rem",
                        padding: "0.25rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "#ffffff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "#b3b3b3";
                      }}
                    >
                      {showPassword ? (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      ) : (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Password Requirements */}
                  <div style={{ marginTop: "0.75rem" }}>
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "#888",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Password must contain:
                    </p>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.25rem",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            color:
                              formData.password.length >= 8
                                ? "#00cc66"
                                : "#888",
                            fontSize: "0.85rem",
                          }}
                        >
                          {formData.password.length >= 8 ? "✓" : "•"} At least 8
                          characters
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            color: /[A-Z]/.test(formData.password)
                              ? "#00cc66"
                              : "#888",
                            fontSize: "0.85rem",
                          }}
                        >
                          {/[A-Z]/.test(formData.password) ? "✓" : "•"} One
                          uppercase letter
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <span
                          style={{
                            color: /[!@#$%^&*(),.?":{}|<>]/.test(
                              formData.password
                            )
                              ? "#00cc66"
                              : "#888",
                            fontSize: "0.85rem",
                          }}
                        >
                          {/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)
                            ? "✓"
                            : "•"}{" "}
                          One special character (!, @, #, etc.)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Password Strength Indicator */}
                  {formData.password.length > 0 && (
                    <div style={{ marginTop: "0.75rem" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <span style={{ fontSize: "0.85rem", color: "#888" }}>
                          Password strength:
                        </span>
                        <span
                          style={{
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            color: getStrengthColor(),
                            textTransform: "capitalize",
                          }}
                        >
                          {getStrengthLabel()}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: isMobile ? "0.25rem" : "0.5rem",
                          height: isMobile ? "4px" : "6px",
                        }}
                      >
                        <div
                          style={{
                            flex: 1,
                            backgroundColor:
                              passwordStrength >= 1
                                ? getStrengthColor()
                                : "#3a3a3a",
                            borderRadius: "3px",
                            transition: "background-color 0.3s ease",
                          }}
                        />
                        <div
                          style={{
                            flex: 1,
                            backgroundColor:
                              passwordStrength >= 2
                                ? getStrengthColor()
                                : "#3a3a3a",
                            borderRadius: "3px",
                            transition: "background-color 0.3s ease",
                          }}
                        />
                        <div
                          style={{
                            flex: 1,
                            backgroundColor:
                              passwordStrength >= 3
                                ? getStrengthColor()
                                : "#3a3a3a",
                            borderRadius: "3px",
                            transition: "background-color 0.3s ease",
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "1.5rem" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      fontSize: "1rem",
                      color: "#fff",
                      fontWeight: "500",
                    }}
                  >
                    Confirm Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      required
                      style={{
                        width: "100%",
                        padding: "1rem",
                        paddingRight: "3rem",
                        fontSize: "1rem",
                        backgroundColor: "#000",
                        border: "2px solid #000000",
                        borderRadius: "8px",
                        color: "#fff",
                        outline: "none",
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = "#E50914";
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#3a3a3a";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      style={{
                        position: "absolute",
                        right: "1rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#b3b3b3",
                        fontSize: "1.2rem",
                        padding: "0.25rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "#ffffff";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "#b3b3b3";
                      }}
                    >
                      {showConfirmPassword ? (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      ) : (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {formData.confirmPassword &&
                    formData.password !== formData.confirmPassword && (
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "#ff4444",
                          marginTop: "0.5rem",
                        }}
                      >
                        Passwords do not match
                      </p>
                    )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: isMobile ? "0.875rem" : "1rem",
                    fontSize: isMobile ? "1rem" : "1.1rem",
                    fontWeight: "600",
                    backgroundColor: "#E50914",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    cursor: loading ? "not-allowed" : "pointer",
                    opacity: loading ? 0.5 : 1,
                    transition: "all 0.3s ease",
                    marginBottom: isMobile ? "1.5rem" : "2rem",
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = "#b20710";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#E50914";
                  }}
                >
                  {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                </button>
              </form>

              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: isMobile ? "0.9rem" : "1rem",
                    color: "#b3b3b3",
                  }}
                >
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    style={{
                      color: "#E50914",
                      fontWeight: "600",
                      textDecoration: "none",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.textDecoration = "underline";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.textDecoration = "none";
                    }}
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
