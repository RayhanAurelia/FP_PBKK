/**
 * ============================================================================
 * HOMEPAGE / LANDING PAGE - JajalRecipes Platform
 * ============================================================================
 *
 * HALAMAN: Homepage / Landing Page
 * ROUTE: / (root)
 *
 * DESKRIPSI:
 * Halaman utama JajalRecipes yang berfungsi sebagai landing page untuk
 * pengunjung baru. Menampilkan value proposition, fitur-fitur platform,
 * top recipes (resep terpopuler), FAQ section, dan call-to-action untuk
 * mendaftar atau login.
 *
 * FITUR UTAMA:
 * 1. Hero Section
 *    - Judul besar dengan tagline menarik
 *    - Call-to-action buttons: "Mulai Sekarang", "Pelajari Lebih Lanjut"
 *    - Background gradient merah-hitam (Netflix-style)
 *    - Responsive text sizing
 *
 * 2. Features Section (6 Fitur Utama)
 *    - Temukan Resep: Browse ribuan resep dari berbagai masakan
 *    - Buat Resep: Share kreasi kuliner ke komunitas
 *    - Komunitas: Terhubung dengan pecinta kuliner
 *    - Simpan Favorit: Koleksi resep favorit
 *    - Review & Rating: Berikan ulasan dan rating
 *    - Filter Pencarian: Cari berdasarkan kesulitan, waktu, bahan
 *    Setiap fitur dengan icon, judul, dan deskripsi detail
 *
 * 3. Top Recipes Carousel
 *    - Menampilkan 10 resep dengan likes terbanyak
 *    - Horizontal scrollable dengan navigation arrows
 *    - Show recipe image, title, stats (views, likes, reviews)
 *    - Click → redirect ke /dashboard (must login first)
 *
 * 4. How It Works Section
 *    - 3 langkah sederhana: Daftar → Eksplor → Masak
 *    - Numbered steps dengan icon dan deskripsi
 *    - Visual flow dari registration sampai cooking
 *
 * 5. FAQ Section
 *    - 8 pertanyaan umum dengan jawaban lengkap
 *    - Accordion interface (expand/collapse)
 *    - Smooth animations
 *    - Topics: platform overview, registration, pricing, community
 *
 * 6. Call-to-Action Footer
 *    - "Siap Memulai Perjalanan Kuliner Anda?"
 *    - Button "Gabung Sekarang" → /register
 *    - Gradient background dengan effect
 *
 * INTEGRASI API:
 * - GET /recipes - Fetch top recipes untuk carousel
 *   Query: none (get all recipes)
 *   Response: { data: Recipe[] } atau { recipes: Recipe[] }
 *   Processing: Sort by _count.likes descending, take top 10
 *
 * AUTO-REDIRECT:
 * - Jika user sudah login (user !== null):
 *   → Redirect otomatis ke /dashboard
 *   → Homepage hanya untuk guest users
 *
 * STATE MANAGEMENT:
 * - openFaq: number | null - Index FAQ yang terbuka
 * - showLeftArrow: boolean - Visibility panah kiri carousel
 * - showRightArrow: boolean - Visibility panah kanan carousel
 * - topRecipes: Recipe[] - Array 10 resep terpopuler
 * - loadingRecipes: boolean - Loading state saat fetch recipes
 *
 * RECIPE DATA STRUCTURE:
 * ```typescript
 * interface Recipe {
 *   id: string
 *   title: string
 *   images: { imageUrl: string }[]
 *   viewCount: number
 *   _count: {
 *     likes: number
 *     reviews: number
 *   }
 * }
 * ```
 *
 * TOP RECIPES LOGIC:
 * 1. Fetch all recipes dari GET /recipes
 * 2. Extract likes count dari _count.likes atau fallback ke 0
 * 3. Sort descending berdasarkan likesCount
 * 4. Take top 10 recipes
 * 5. Display di horizontal carousel
 *
 * CAROUSEL FEATURES:
 * - Horizontal scroll dengan smooth behavior
 * - Left/right arrow navigation
 * - Auto hide arrows ketika di ujung
 * - Responsive card sizing
 * - Hover effects pada recipe cards
 *
 * RESPONSIVE DESIGN:
 * - Desktop (>1024px):
 *   - 3 kolom untuk features grid
 *   - Large hero text (4rem)
 *   - Wide carousel cards (280px)
 *
 * - Tablet (768-1024px):
 *   - 2 kolom untuk features
 *   - Medium hero text (3rem)
 *   - Medium carousel cards (250px)
 *
 * - Mobile (<768px):
 *   - 1 kolom untuk features (stacked)
 *   - Small hero text (2rem)
 *   - Full-width carousel cards
 *   - Touch swipe untuk carousel
 *
 * FAQ TOPICS:
 * 1. Apa itu Jajal Recipe?
 * 2. Bagaimana cara bergabung?
 * 3. Apakah gratis?
 * 4. Apa saja fitur utamanya?
 * 5. Bagaimana cara membuat resep?
 * 6. Bisakah saya berbagi resep pribadi?
 * 7. Bagaimana sistem komunitas?
 * 8. Apakah ada aplikasi mobile?
 *
 * FEATURES ICONS:
 * - FaUtensils - Temukan Resep (utensils/alat masak)
 * - FaBook - Buat Resep (cookbook)
 * - FaUsers - Komunitas (group of people)
 * - FaHeart - Simpan Favorit (heart/love)
 * - FaStar - Review & Rating (star rating)
 * - FaFilter - Filter Pencarian (filter/funnel)
 *
 * NAVIGASI:
 * - "Mulai Sekarang" button → /register
 * - "Pelajari Lebih Lanjut" button → Scroll to features section
 * - Recipe cards → /dashboard (redirect to login if not authenticated)
 * - "Gabung Sekarang" CTA → /register
 * - Navbar → Login/Register links
 *
 * COLOR SCHEME:
 * - Primary: #E50914 (Netflix Red)
 * - Background: #000000 (Black)
 * - Text: #FFFFFF (White)
 * - Accent: Gradients merah ke hitam
 * - Cards: rgba(255,255,255,0.05) dengan backdrop blur
 *
 * ANIMATIONS:
 * - Hero section fade-in
 * - Features cards hover lift effect
 * - Carousel smooth scroll
 * - FAQ accordion expand/collapse
 * - Button hover glow effects
 * - Recipe card hover scale
 *
 * ERROR HANDLING:
 * - Failed to fetch recipes → Set empty array, show "no recipes"
 * - Console.log errors untuk debugging
 * - Graceful fallback untuk missing data
 *
 * KOMPONEN YANG DIGUNAKAN:
 * - Layout - Navbar dan footer wrapper
 * - useAuth - Check user authentication status
 * - useRouter - Client-side navigation
 * - api - Axios instance untuk API calls
 * - React Icons - FaStar, FaSearch, FaFilter, dll
 *
 * LOADING STATES:
 * - loadingRecipes = true → Show skeleton/loading text
 * - loadingRecipes = false → Show recipe cards
 * - Empty state jika topRecipes.length === 0
 * ============================================================================
 */

import React, { useState } from "react";
import Layout from "@/components/Layout";
import { useAuth } from "@/lib/AuthContext";
import Link from "next/link";
import { useRouter } from "next/router";
import api from "@/lib/api";
import {
  FaStar,
  FaSearch,
  FaFilter,
  FaUtensils,
  FaBook,
  FaUsers,
  FaHeart,
} from "react-icons/fa";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [topRecipes, setTopRecipes] = useState<any[]>([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);

  React.useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  React.useEffect(() => {
    fetchTopRecipes();
  }, []);

  const fetchTopRecipes = async () => {
    try {
      setLoadingRecipes(true);
      const response = await api.get("/recipes");
      console.log("Raw API Response:", response.data);

      const recipes = response.data?.data || response.data || [];
      console.log("Recipes array:", recipes);

      // Sort by likes count and get top 10
      const sorted = recipes
        .map((r: any) => ({
          ...r,
          likesCount: r._count?.likes || r.likes || 0,
        }))
        .sort((a: any, b: any) => b.likesCount - a.likesCount)
        .slice(0, 10);

      console.log("Sorted recipes:", sorted);
      setTopRecipes(sorted);
    } catch (error) {
      console.error("Failed to fetch top recipes:", error);
      setTopRecipes([]);
    } finally {
      setLoadingRecipes(false);
    }
  };

  if (user) {
    return null;
  }

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const features = [
    {
      title: "Temukan Resep",
      description:
        "Jelajahi ribuan resep dari berbagai masakan dunia dengan mudah. Dari makanan tradisional hingga modern, semua ada di sini.",
      iconComponent: FaUtensils,
      iconColor: "#E50914",
    },
    {
      title: "Buat Resep",
      description:
        "Bagikan kreasi kuliner Anda dengan komunitas. Buat resep sendiri dan inspirasi jutaan pengguna lainnya.",
      iconComponent: FaBook,
      iconColor: "#E50914",
    },
    {
      title: "Komunitas",
      description:
        "Terhubung dengan pecinta kuliner lainnya. Diskusi, berbagi tips, dan belajar dari chef profesional.",
      iconComponent: FaUsers,
      iconColor: "#E50914",
    },
    {
      title: "Simpan Favorit",
      description:
        "Kumpulkan resep favorit dalam koleksi Anda. Akses kapan saja dan dimana saja dengan mudah.",
      iconComponent: FaHeart,
      iconColor: "#E50914",
    },
    {
      title: "Review & Rating",
      description:
        "Berikan ulasan dan rating untuk resep. Bantu pengguna lain menemukan resep terbaik dengan review Anda.",
      iconComponent: FaStar,
      iconColor: "#E50914",
    },
    {
      title: "Filter Pencarian",
      description:
        "Cari resep berdasarkan tingkat kesulitan, waktu memasak, atau bahan yang tersedia di dapur Anda.",
      iconComponent: FaFilter,
      iconColor: "#E50914",
    },
  ];

  const faqs = [
    {
      question: "Apa itu Jajal Recipe?",
      answer:
        "Jajal Recipe adalah platform berbagi resep yang memungkinkan Anda menemukan, membuat, dan berbagi resep masakan dengan komunitas pecinta kuliner di seluruh dunia. Anda dapat menjelajahi ribuan resep, membuat resep sendiri, dan terhubung dengan pengguna lainnya.",
    },
    {
      question: "Apakah Jajal Recipe gratis?",
      answer:
        "Ya! Jajal Recipe sepenuhnya gratis untuk digunakan. Anda dapat mendaftar, membuat resep, dan mengakses semua fitur tanpa biaya apapun. Tidak ada biaya tersembunyi atau langganan premium.",
    },
    {
      question: "Bagaimana cara membuat resep?",
      answer:
        "Setelah mendaftar dan login, klik tombol 'Create' di menu navigasi. Isi form dengan judul resep, deskripsi, bahan-bahan, langkah-langkah memasak, waktu memasak, tingkat kesulitan, dan unggah foto resep Anda. Kemudian klik 'Publish' untuk membagikan resep Anda dengan komunitas.",
    },
    {
      question: "Bisakah saya mengedit atau menghapus resep saya?",
      answer:
        "Tentu saja! Anda memiliki kontrol penuh atas resep yang Anda buat. Buka halaman detail resep Anda, dan Anda akan melihat tombol 'Edit' dan 'Delete' untuk mengelola resep Anda.",
    },
    {
      question: "Bagaimana cara mencari resep tertentu?",
      answer:
        "Gunakan fitur pencarian di halaman Dashboard setelah login. Anda dapat mencari berdasarkan nama resep, filter berdasarkan tingkat kesulitan (Easy, Medium, Hard), dan menjelajahi resep dengan pagination yang mudah.",
    },
    {
      question: "Apakah saya perlu login untuk melihat resep?",
      answer:
        "Ya, untuk menjaga kualitas komunitas dan memberikan pengalaman terbaik, Anda perlu membuat akun dan login untuk mengakses resep, membuat resep, dan berinteraksi dengan pengguna lain.",
    },
  ];

  return (
    <div>
      {/* Hero Section with Background Image */}
      <div
        style={{
          position: "relative",
          minHeight: "100vh",
          backgroundImage: "url('/images/bg-2.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        ></div>

        {/* Logo - Top Left */}
        <Link
          href="/"
          style={{
            position: "absolute",
            top: "1.5rem",
            left: "2rem",
            zIndex: 20,
            textDecoration: "none",
          }}
        >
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

        {/* Auth Buttons - Top Right */}
        <div
          style={{
            position: "absolute",
            top: "1.5rem",
            right: "2rem",
            zIndex: 20,
            display: "flex",
            gap: "0.75rem",
          }}
        >
          <Link href="/login" style={{ textDecoration: "none" }}>
            <button
              style={{
                padding: "0.5rem 1.25rem",
                backgroundColor: "transparent",
                color: "#2c2c2c",
                border: "2px solid rgba(255, 255, 255, 0.6)",
                borderRadius: "6px",
                fontSize: "0.9rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  "rgba(255, 255, 255, 0.1)";
                e.currentTarget.style.borderColor = "#ffffff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.6)";
              }}
            >
              Log In
            </button>
          </Link>
          <Link href="/register" style={{ textDecoration: "none" }}>
            <button
              style={{
                padding: "0.5rem 1.25rem",
                backgroundColor: "#E50914",
                color: "#fff",
                border: "2px solid #E50914",
                borderRadius: "6px",
                fontSize: "0.9rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#b20710";
                e.currentTarget.style.borderColor = "#b20710";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#E50914";
                e.currentTarget.style.borderColor = "#E50914";
              }}
            >
              Sign Up
            </button>
          </Link>
        </div>

        {/* Content */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <h1
            style={{
              fontSize: "clamp(2rem, 8vw, 5rem)",
              fontWeight: "900",
              color: "#E50914",
              marginBottom: "0.75rem",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              fontFamily: "'Bebas Neue', 'Impact', 'Arial Black', sans-serif",
              textShadow: "4px 4px 8px rgba(0, 0, 0, 0.5)",
            }}
          >
            BEST RECIPE
          </h1>
          <p
            style={{
              fontSize: "clamp(1rem, 3vw, 1.8rem)",
              color: "#f4f4f4",
              fontWeight: "400",
              letterSpacing: "0.02em",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
              marginBottom: "1.5rem",
            }}
          >
            The Recipe People Can Rely On
          </p>
        </div>

        {/* Scroll Indicator */}
        <div
          style={{
            position: "absolute",
            bottom: "2rem",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
          }}
        >
          <div
            style={{
              width: "45px",
              height: "75px",
              border: "3px solid rgba(255, 255, 255, 0.8)",
              borderRadius: "30px",
              position: "relative",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "18px",
                backgroundColor: "#E50914",
                borderRadius: "6px",
                position: "absolute",
                top: "12px",
                left: "50%",
                transform: "translateX(-50%)",
                animation: "scroll-down 2s infinite",
              }}
            ></div>
          </div>
        </div>

        {/* Keyframe Animation */}
        <style jsx>{`
          @keyframes scroll-down {
            0% {
              opacity: 1;
              top: 12px;
            }
            50% {
              opacity: 0.5;
              top: 36px;
            }
            100% {
              opacity: 0;
              top: 48px;
            }
          }
        `}</style>
      </div>

      {/* Curved Divider with Shadow */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100px",
          backgroundColor: "#000",
          overflow: "hidden",
        }}
      >
        <svg
          viewBox="0 0 1440 100"
          style={{
            position: "absolute",
            top: "-1px",
            left: 0,
            width: "100%",
            height: "100%",
          }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id="curveGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                style={{ stopColor: "#E50914", stopOpacity: 0.8 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#E50914", stopOpacity: 1 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#E50914", stopOpacity: 0.8 }}
              />
            </linearGradient>
            <filter
              id="shadowFilter"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur in="SourceAlpha" stdDeviation="8" />
              <feOffset dx="0" dy="4" result="offsetblur" />
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.5" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M0,50 Q360,10 720,50 T1440,50 L1440,0 L0,0 Z"
            fill="url(#curveGradient)"
            filter="url(#shadowFilter)"
          />
        </svg>
        {/* Red glow effect above */}
        <div
          style={{
            position: "absolute",
            top: "20px",
            left: 0,
            right: 0,
            height: "40px",
            background:
              "radial-gradient(ellipse at center, rgba(229, 9, 20, 0.3) 0%, transparent 70%)",
            filter: "blur(20px)",
          }}
        ></div>
        {/* Red glow effect below */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "60px",
            background:
              "linear-gradient(to bottom, rgba(229, 9, 20, 0.2) 0%, transparent 100%)",
            filter: "blur(15px)",
          }}
        ></div>
      </div>

      {/* Top 10 Best Recipes Section */}
      <div
        style={{
          backgroundColor: "#000",
          padding: "5rem 2rem",
          marginTop: "-1px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          className="w-full max-w-7xl mx-auto"
          style={{ position: "relative", zIndex: 1 }}
        >
          {/* Title aligned with cards */}
          <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
            <h2
              style={{
                fontSize: "2.25rem",
                fontWeight: "bold",
                color: "#fff",
                marginBottom: "2rem",
                letterSpacing: "0.02em",
              }}
            >
              Top 10 Best Recipes!
            </h2>
          </div>

          {/* Navigation and Scroll Container Wrapper */}
          <div
            style={{
              position: "relative",
              maxWidth: "1300px",
              margin: "0 auto",
              paddingLeft: "50px",
              paddingRight: "50px",
              minHeight: "400px",
              paddingTop: "10px",
              paddingBottom: "30px",
            }}
          >
            {/* Left Arrow */}
            {showLeftArrow && (
              <button
                onClick={() => {
                  const container = document.getElementById("trending-scroll");
                  if (container) {
                    container.scrollBy({ left: -1300, behavior: "smooth" });
                  }
                }}
                style={{
                  position: "absolute",
                  left: "0px",
                  top: "45%",
                  transform: "translateY(-50%)",
                  zIndex: 10,
                  width: "35px",
                  height: "120px",
                  borderRadius: "6px",
                  backgroundColor: "#2a2a2a",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#1a1a1a";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#000000";
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 12 12"
                  style={{ transform: "rotate(90deg)" }}
                >
                  <path fill="#ffffff" d="M6 9L1 4h10z" />
                </svg>
              </button>
            )}

            {/* Right Arrow */}
            {showRightArrow && (
              <button
                onClick={() => {
                  const container = document.getElementById("trending-scroll");
                  if (container) {
                    container.scrollBy({ left: 1300, behavior: "smooth" });
                  }
                }}
                style={{
                  position: "absolute",
                  right: "0px",
                  top: "45%",
                  transform: "translateY(-50%)",
                  zIndex: 10,
                  width: "35px",
                  height: "120px",
                  borderRadius: "6px",
                  backgroundColor: "#2a2a2a",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#1a1a1a";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#000000";
                }}
              >
                ›
              </button>
            )}

            {/* Horizontal Scroll Container */}
            <div
              id="trending-scroll"
              style={{
                display: "flex",
                gap: "1.25rem",
                overflowX: "auto",
                paddingTop: "20px",
                paddingBottom: "20px",
                paddingLeft: "30px",
                paddingRight: "30px",
                scrollbarWidth: "none",
                scrollBehavior: "smooth",
                minHeight: "300px",
              }}
              className="scroll-container"
              onScroll={(e) => {
                const container = e.currentTarget;
                const scrollLeft = container.scrollLeft;
                setShowLeftArrow(scrollLeft > 50);
                setShowRightArrow(
                  scrollLeft <
                    container.scrollWidth - container.clientWidth - 50
                );
              }}
            >
              {loadingRecipes ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    color: "#fff",
                    fontSize: "1.2rem",
                  }}
                >
                  Loading top recipes...
                </div>
              ) : topRecipes.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    color: "#000000",
                    fontSize: "1.1rem",
                  }}
                >
                  No recipes available yet
                </div>
              ) : (
                topRecipes.map((recipe, index) => (
                  <div
                    key={index}
                    style={{
                      position: "relative",
                      minWidth: "190px",
                      height: "280px",
                      flexShrink: 0,
                      borderRadius: "16px",
                    }}
                  >
                    {/* Rank Number - Di bawah kiri card dengan garis luar putih */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "1.25rem",
                        left: "-8px",
                        fontSize: "5rem",
                        fontWeight: "900",
                        background:
                          "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 50%, #0a0a0a 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        WebkitTextStroke: "1.5px rgba(255, 255, 255, 0.8)",
                        lineHeight: "1",
                        fontFamily: "'Impact', 'Arial Black', sans-serif",
                        zIndex: 10,
                        filter: "drop-shadow(0 0 6px rgba(0, 0, 0, 0.8))",
                      }}
                    >
                      {index + 1}
                    </div>

                    {/* Card Container */}
                    <div
                      onClick={() =>
                        router.push(user ? `/recipes/${recipe.id}` : "/login")
                      }
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        borderRadius: "12px",
                        overflow: "visible",
                        cursor: "pointer",
                        transition: "transform 0.3s ease",
                        backgroundColor: "#1a1a1a",
                        transformOrigin: "center center",
                        willChange: "transform",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform =
                          "translateZ(20px) scale(1.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform =
                          "translateZ(0) scale(1)";
                      }}
                    >
                      {/* Inner wrapper untuk overflow hidden pada image */}
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          borderRadius: "12px",
                          overflow: "hidden",
                        }}
                      >
                        {/* Background Image */}
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundImage: `url(${
                              recipe.images?.[0]?.imageUrl ||
                              "/images/placeholder.jpg"
                            })`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            filter: "brightness(0.7)",
                          }}
                        ></div>

                        {/* Gradient Overlay */}
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background:
                              "linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 50%)",
                          }}
                        ></div>

                        {/* Title */}
                        <div
                          style={{
                            position: "absolute",
                            top: "1rem",
                            left: "0.75rem",
                            right: "0.75rem",
                            zIndex: 2,
                            textAlign: "center",
                          }}
                        >
                          <h3
                            style={{
                              fontSize: "1rem",
                              fontWeight: "bold",
                              color: "#fff",
                              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)",
                            }}
                          >
                            {recipe.title}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <style jsx>{`
            .scroll-container::-webkit-scrollbar {
              display: none;
            }
          `}</style>
        </div>
      </div>

      {/* Features Section */}
      <div
        style={{
          backgroundColor: "#000",
          padding: "3rem 2rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          <h2
            className="text-3xl font-bold text-white fade-in"
            style={{
              fontSize: "2.25rem",
              fontWeight: "bold",
              letterSpacing: "0.02em",
              marginBottom: "2rem",
              color: "#fff",
            }}
          >
            Our Feature!
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1.75rem",
            }}
          >
            {features.map((feature, index) => (
              <div
                key={index}
                className="fade-in"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  position: "relative",
                }}
              >
                <div
                  className="transition-all duration-300 h-full overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0, 0, 0, 0.85) 0%, rgba(20, 20, 20, 0.85) 100%)",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
                    backdropFilter: "blur(10px)",
                    position: "relative",
                    zIndex: 1,
                    padding: "1.75rem",
                    minHeight: "240px",
                    height: "100%",
                    display: "flex",
                    borderRadius: "0.75rem",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(0, 0, 0, 0.95) 0%, rgba(20, 20, 20, 0.95) 100%)";
                    e.currentTarget.style.boxShadow =
                      "0 12px 40px rgba(229, 9, 20, 0.4)";
                    e.currentTarget.style.transform =
                      "translateY(-8px) scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "linear-gradient(135deg, rgba(0, 0, 0, 0.85) 0%, rgba(20, 20, 20, 0.85) 100%)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 24px rgba(0, 0, 0, 0.4)";
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                  }}
                >
                  {/* Content Section */}
                  <div>
                    <h3
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        marginBottom: "0.75rem",
                        color: "#ffffff",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      style={{
                        fontSize: "0.95rem",
                        lineHeight: "1.6",
                        color: "#ffffff",
                      }}
                    >
                      {feature.description}
                    </p>
                  </div>

                  {/* Icon at Bottom Right */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "1.5rem",
                    }}
                  >
                    <div
                      style={{
                        width: "65px",
                        height: "65px",
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, rgba(229, 9, 20, 0.3) 0%, rgba(109, 86, 56, 0.5) 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow:
                          "0 4px 16px rgba(0, 0, 0, 0.4), inset 0 2px 8px rgba(255, 255, 255, 0.05)",
                      }}
                    >
                      <feature.iconComponent
                        style={{
                          fontSize: "2rem",
                          color: feature.iconColor,
                          filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.4))",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Curved Red Divider */}
      <div
        style={{
          position: "relative",
          backgroundColor: "#000",
          height: "150px",
          overflow: "hidden",
        }}
      >
        <svg
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: "150px",
          }}
        >
          <defs>
            <linearGradient id="redGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop
                offset="0%"
                style={{ stopColor: "#E50914", stopOpacity: 1 }}
              />
              <stop
                offset="50%"
                style={{ stopColor: "#E50914", stopOpacity: 1 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: "#E50914", stopOpacity: 1 }}
              />
            </linearGradient>
            <filter id="redShadowFilter2">
              <feGaussianBlur in="SourceAlpha" stdDeviation="8" />
              <feOffset dx="0" dy="-4" result="offsetblur" />
              <feFlood floodColor="rgba(229, 9, 20, 0.6)" />
              <feComposite in2="offsetblur" operator="in" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M0,75 Q360,15 720,75 T1440,75 L1440,150 L0,150 Z"
            fill="url(#redGradient2)"
            filter="url(#redShadowFilter2)"
          />
        </svg>
        {/* Red glow effect above */}
        <div
          style={{
            position: "absolute",
            bottom: "100px",
            left: 0,
            right: 0,
            height: "40px",
            background:
              "radial-gradient(ellipse at center, rgba(229, 9, 20, 0.3) 0%, transparent 70%)",
            filter: "blur(20px)",
          }}
        ></div>
        {/* Red glow effect below */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "60px",
            background:
              "linear-gradient(to bottom, rgba(229, 9, 20, 0.2) 0%, transparent 100%)",
            filter: "blur(15px)",
          }}
        ></div>
      </div>

      {/* FAQ Section */}
      <div
        className="py-20"
        style={{ backgroundColor: "#000", paddingTop: "4rem" }}
      >
        <div
          style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 2rem" }}
        >
          <h2
            style={{
              fontSize: "2.25rem",
              fontWeight: "bold",
              color: "#fff",
              letterSpacing: "0.02em",
              marginBottom: "1.5rem",
              textAlign: "left",
            }}
          >
            Tanya Jawab Umum
          </h2>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {faqs.map((faq, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "#000000",
                  marginBottom: "0",
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                }}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "1.75rem 2rem",
                    backgroundColor: "#000000",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1a1a1a";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#000000";
                  }}
                >
                  <h3
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: "400",
                      color: "#ffffff",
                      paddingRight: "2rem",
                      lineHeight: "1.4",
                    }}
                  >
                    {faq.question}
                  </h3>
                  <span
                    style={{
                      fontSize: "3rem",
                      color: "#ffffff",
                      flexShrink: 0,
                      width: "50px",
                      height: "50px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "transform 0.3s ease",
                      transform:
                        openFaq === index ? "rotate(45deg)" : "rotate(0deg)",
                      lineHeight: "1",
                    }}
                  >
                    +
                  </span>
                </button>
                <div
                  style={{
                    maxHeight: openFaq === index ? "500px" : "0",
                    overflow: "hidden",
                    transition: "max-height 0.3s ease",
                  }}
                >
                  <div
                    style={{
                      padding: "2rem 2.5rem 2.5rem 2.5rem",
                      backgroundColor: "#000000",
                      borderTop: "1px solid #333333",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "1.75rem",
                        lineHeight: "1.6",
                        color: "#ffffff",
                        fontWeight: "300",
                      }}
                    >
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div
        style={{
          backgroundColor: "#000",
          paddingTop: "6rem",
          paddingBottom: "4rem",
        }}
      >
        <div
          style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 4rem" }}
        >
          {/* Red Line Divider */}
          <div
            style={{
              width: "100%",
              height: "3px",
              background:
                "linear-gradient(to right, #E50914, #ff0a16, #E50914)",
              marginBottom: "4rem",
              borderRadius: "2px",
            }}
          ></div>

          <h2
            style={{
              fontSize: "2rem",
              fontWeight: "bold",
              color: "#fff",
              letterSpacing: "0.02em",
              marginBottom: "1.5rem",
              textAlign: "left",
            }}
          >
            Hubungi Saya!
          </h2>

          {/* Contact Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.25rem",
              marginBottom: "2.5rem",
            }}
          >
            {/* WhatsApp Card */}
            <a
              href="https://wa.me/6285348084698"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                backgroundColor: "#1f1f1f",
                padding: "1.5rem",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: "1.25rem",
                textDecoration: "none",
                transition: "all 0.3s ease",
                border: "2px solid #2a2a2a",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2a2a2a";
                e.currentTarget.style.borderColor = "#25D366";
                e.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1f1f1f";
                e.currentTarget.style.borderColor = "#2a2a2a";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  fontSize: "3rem",
                  width: "55px",
                  height: "55px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#25D366",
                  borderRadius: "50%",
                  flexShrink: 0,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="white"
                  style={{ width: "32px", height: "32px" }}
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    color: "#fff",
                    marginBottom: "0.35rem",
                  }}
                >
                  WhatsApp
                </h3>
                <p style={{ fontSize: "0.95rem", color: "#b3b3b3", margin: 0 }}>
                  +62 853-4808-4698
                </p>
              </div>
            </a>

            {/* Instagram Card */}
            <a
              href="https://www.instagram.com/rhnaazz?igsh=eGRhMzNhcWd6NzRq"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                backgroundColor: "#1f1f1f",
                padding: "1.5rem",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: "1.25rem",
                textDecoration: "none",
                transition: "all 0.3s ease",
                border: "2px solid #2a2a2a",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#2a2a2a";
                e.currentTarget.style.borderColor = "#E4405F";
                e.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1f1f1f";
                e.currentTarget.style.borderColor = "#2a2a2a";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div
                style={{
                  fontSize: "3rem",
                  width: "55px",
                  height: "55px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                  borderRadius: "50%",
                  flexShrink: 0,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="white"
                  style={{ width: "32px", height: "32px" }}
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: "600",
                    color: "#fff",
                    marginBottom: "0.35rem",
                  }}
                >
                  Instagram
                </h3>
                <p style={{ fontSize: "0.95rem", color: "#b3b3b3", margin: 0 }}>
                  @Rhnaazz
                </p>
              </div>
            </a>
          </div>

          {/* Footer Links */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              borderTop: "1px solid #2a2a2a",
              paddingTop: "1.75rem",
              flexWrap: "wrap",
              gap: "1.25rem",
            }}
          >
            {/* Left Side - Copyright */}
            <div>
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "#b3b3b3",
                  margin: 0,
                }}
              >
                ©2025 Created By Rhnaazz
              </p>
            </div>

            {/* Right Side - Links */}
            <div
              style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}
            >
              <Link
                href="/login"
                style={{
                  fontSize: "0.9rem",
                  color: "#fff",
                  textDecoration: "none",
                  transition: "color 0.3s ease",
                  fontWeight: "bold",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#E50914")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#ffffff")}
              >
                Login
              </Link>
              <Link
                href="/register"
                style={{
                  fontSize: "0.9rem",
                  color: "#fff",
                  textDecoration: "none",
                  transition: "color 0.3s ease",
                  fontWeight: "bold",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#E50914")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#ffffff")}
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
