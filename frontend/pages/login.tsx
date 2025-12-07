/**
 * ============================================================================
 * LOGIN PAGE - User Authentication Page
 * ============================================================================
 *
 * HALAMAN: Login / Masuk
 * ROUTE: /login
 *
 * DESKRIPSI:
 * Halaman autentikasi untuk pengguna masuk ke sistem JajalRecipes.
 * Mendukung login menggunakan email atau username dengan password.
 * Menggunakan design full-screen split layout dengan gambar di satu sisi
 * dan form login di sisi lain.
 *
 * FITUR UTAMA:
 * 1. Login Form
 *    - Input identifier (email atau username)
 *    - Input password dengan toggle show/hide
 *    - Remember Me checkbox
 *    - Submit button dengan loading state
 *
 * 2. Responsive Design
 *    - Desktop: Split screen (image + form)
 *    - Tablet: Stacked layout
 *    - Mobile: Full-screen form dengan logo di atas
 *
 * 3. User Experience
 *    - Real-time error messages
 *    - Loading indicator saat proses login
 *    - Redirect otomatis ke dashboard setelah login
 *    - Link ke halaman register untuk user baru
 *
 * 4. Visual Design
 *    - Background hitam dengan accent merah (#E50914)
 *    - Gradient borders dan hover effects
 *    - Animated logo text di kanan atas
 *    - Login image dengan blur effect
 *
 * INTEGRASI API:
 * - POST /auth/login - Login dengan identifier & password
 *   Request: { identifier: string, password: string }
 *   Response: { accessToken, refreshToken, user }
 *
 * AUTHENTICATION FLOW:
 * 1. User input identifier (email/username) dan password
 * 2. Submit form → call login() dari AuthContext
 * 3. AuthContext mengirim POST /auth/login
 * 4. Jika berhasil: simpan token & user data, redirect ke /dashboard
 * 5. Jika gagal: tampilkan error message
 *
 * STATE MANAGEMENT:
 * - identifier: string - Email atau username input
 * - password: string - Password input
 * - error: string - Error message dari API
 * - loading: boolean - Loading state saat submit
 * - showPassword: boolean - Toggle visibility password
 * - rememberMe: boolean - Checkbox remember me (belum implement)
 *
 * VALIDASI:
 * - Identifier dan password wajib diisi (HTML5 required)
 * - Password minimum 8 karakter (backend validation)
 * - Error handling untuk wrong credentials
 *
 * RESPONSIVE BEHAVIOR:
 * - Desktop (>1024px): Split screen dengan image di kiri
 * - Tablet (768-1024px): Stacked, image kecil di atas
 * - Mobile (<768px): Form only, logo di kanan atas
 *
 * NAVIGASI:
 * - Logo (kanan atas) → Link ke homepage (/)
 * - "Belum punya akun?" → Link ke /register
 * - Setelah login sukses → Redirect ke /dashboard
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - useAuth hook - Autentikasi dan user state
 * - useRouter - Navigation setelah login
 * - useIsMobile, useIsTablet - Responsive detection
 * - Link - Client-side navigation
 *
 * ACCESSIBILITY:
 * - Semantic HTML elements
 * - Keyboard navigation support
 * - Focus states untuk input fields
 * - Label dengan htmlFor attributes
 *
 * ERROR HANDLING:
 * - Invalid credentials → "Email/username atau password salah"
 * - Network errors → "Login failed"
 * - API errors → Display error message dari response
 * ============================================================================
 */

import React, { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/lib/AuthContext";
import Link from "next/link";
import { useIsMobile, useIsTablet } from "@/hooks/useMediaQuery";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(identifier, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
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
                transform: `translateY(${Math.sin((i / 11) * Math.PI) * -8}px)`,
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
          maxWidth: "1400px",
          margin: "auto",
          gap: isMobile ? "2rem" : "3rem",
          alignItems: "center",
          paddingTop: isMobile ? "4rem" : "0",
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
              width: "100%",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: "600px",
                height: isTablet ? "400px" : "650px",
                borderRadius: "24px",
                backgroundImage: "url('/images/login-page.jpg')",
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
            width: "100%",
          }}
        >
          <div style={{ width: "100%", maxWidth: isMobile ? "100%" : "450px" }}>
            <div
              style={{
                textAlign: "center",
                marginBottom: isMobile ? "2rem" : "3rem",
              }}
            >
              <h1
                style={{
                  fontSize: isMobile ? "2rem" : "3rem",
                  fontWeight: "bold",
                  marginBottom: "0.75rem",
                  color: "#E50914",
                }}
              >
                Sign In
              </h1>
              <p
                style={{
                  fontSize: isMobile ? "0.9rem" : "1.1rem",
                  color: "#b3b3b3",
                }}
              >
                Welcome back to JajalRecipes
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
                  marginBottom: "2rem",
                  textAlign: "center",
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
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
                  Email or Username
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@example.com or username"
                  required
                  minLength={3}
                  style={{
                    width: "100%",
                    padding: "1rem",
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
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
              </div>

              {/* Remember Me Checkbox */}
              <div style={{ marginBottom: "2rem" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    cursor: "pointer",
                    userSelect: "none",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    style={{
                      width: "18px",
                      height: "18px",
                      marginRight: "0.75rem",
                      cursor: "pointer",
                      accentColor: "#E50914",
                    }}
                  />
                  <span style={{ fontSize: "0.95rem", color: "#b3b3b3" }}>
                    Remember me
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "1rem",
                  fontSize: "1.1rem",
                  fontWeight: "600",
                  backgroundColor: "#E50914",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.5 : 1,
                  transition: "all 0.3s ease",
                  marginBottom: "2rem",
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
                {loading ? "SIGNING IN..." : "SIGN IN"}
              </button>
            </form>

            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: "1rem", color: "#b3b3b3" }}>
                New to JajalRecipes?{" "}
                <Link
                  href="/register"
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
                  Sign up now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
