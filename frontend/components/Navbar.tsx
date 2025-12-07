import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/router";
import Image from "next/image";

const Navbar = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const isActive = (href: string) => router.pathname === href;

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        backgroundColor: scrolled ? "#1f1f1f" : "rgba(31, 31, 31, 0.95)",
        borderBottom: "2px solid #8B6F47",
        boxShadow: scrolled ? "0 4px 12px rgba(0, 0, 0, 0.5)" : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ maxWidth: "1600px", margin: "0 auto", padding: "0 4rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "70px",
          }}
        >
          {/* Logo - Left Side */}
          <Link
            href={user ? "/dashboard" : "/"}
            style={{
              fontSize: "1.75rem",
              //   fontWeight: "600",
              color: "#8B6F47",
              textDecoration: "none",
              transition: "opacity 0.2s",
              fontFamily: "'Bebas Neue', 'Impact', 'Arial Black', sans-serif",
              letterSpacing: "0.5px",
              marginRight: "auto",
              paddingLeft: "2rem",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.opacity = "0.8";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.opacity = "1";
            }}
          >
            JajalRecipes
          </Link>

          {/* Center Menu - Desktop */}
          <div
            className="hidden md:flex"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "3rem",
              marginRight: "auto",
              marginLeft: "4rem",
            }}
          >
            <Link
              href="/dashboard"
              style={{
                fontSize: "1.125rem",
                fontWeight: "700",
                color: isActive("/dashboard") ? "#8B6F47" : "#d0d0d0",
                textDecoration: "none",
                transition: "all 0.3s",
                textShadow: isActive("/dashboard")
                  ? "0 0 12px rgba(139, 111, 71, 0.8)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "#8B6F47";
                (e.target as HTMLElement).style.textShadow =
                  "0 0 12px rgba(139, 111, 71, 0.8)";
              }}
              onMouseLeave={(e) => {
                if (!isActive("/dashboard")) {
                  (e.target as HTMLElement).style.color = "#d0d0d0";
                  (e.target as HTMLElement).style.textShadow = "none";
                }
              }}
            >
              Recipes
            </Link>
            <Link
              href="/shop"
              style={{
                fontSize: "1.125rem",
                fontWeight: "700",
                color: isActive("/shop") ? "#8B6F47" : "#d0d0d0",
                textDecoration: "none",
                transition: "all 0.3s",
                textShadow: isActive("/shop")
                  ? "0 0 12px rgba(139, 111, 71, 0.8)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "#8B6F47";
                (e.target as HTMLElement).style.textShadow =
                  "0 0 12px rgba(139, 111, 71, 0.8)";
              }}
              onMouseLeave={(e) => {
                if (!isActive("/shop")) {
                  (e.target as HTMLElement).style.color = "#d0d0d0";
                  (e.target as HTMLElement).style.textShadow = "none";
                }
              }}
            >
              Shop
            </Link>
            <Link
              href="/orders"
              style={{
                fontSize: "1.125rem",
                fontWeight: "700",
                color: isActive("/orders") ? "#8B6F47" : "#d0d0d0",
                textDecoration: "none",
                transition: "all 0.3s",
                textShadow: isActive("/orders")
                  ? "0 0 12px rgba(139, 111, 71, 0.8)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "#8B6F47";
                (e.target as HTMLElement).style.textShadow =
                  "0 0 12px rgba(139, 111, 71, 0.8)";
              }}
              onMouseLeave={(e) => {
                if (!isActive("/orders")) {
                  (e.target as HTMLElement).style.color = "#d0d0d0";
                  (e.target as HTMLElement).style.textShadow = "none";
                }
              }}
            >
              Orders
            </Link>
            <Link
              href="/about"
              style={{
                fontSize: "1.125rem",
                fontWeight: "700",
                color: isActive("/about") ? "#8B6F47" : "#d0d0d0",
                textDecoration: "none",
                transition: "all 0.3s",
                textShadow: isActive("/about")
                  ? "0 0 12px rgba(139, 111, 71, 0.8)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "#8B6F47";
                (e.target as HTMLElement).style.textShadow =
                  "0 0 12px rgba(139, 111, 71, 0.8)";
              }}
              onMouseLeave={(e) => {
                if (!isActive("/about")) {
                  (e.target as HTMLElement).style.color = "#d0d0d0";
                  (e.target as HTMLElement).style.textShadow = "none";
                }
              }}
            >
              About Us
            </Link>
            <Link
              href="/contact"
              style={{
                fontSize: "1.125rem",
                fontWeight: "700",
                color: isActive("/contact") ? "#8B6F47" : "#d0d0d0",
                textDecoration: "none",
                transition: "all 0.3s",
                textShadow: isActive("/contact")
                  ? "0 0 12px rgba(139, 111, 71, 0.8)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.color = "#8B6F47";
                (e.target as HTMLElement).style.textShadow =
                  "0 0 12px rgba(139, 111, 71, 0.8)";
              }}
              onMouseLeave={(e) => {
                if (!isActive("/contact")) {
                  (e.target as HTMLElement).style.color = "#d0d0d0";
                  (e.target as HTMLElement).style.textShadow = "none";
                }
              }}
            >
              Contact
            </Link>
          </div>

          {/* Right Side - Auth Buttons */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginLeft: "auto",
              paddingRight: "2rem",
            }}
          >
            {user ? (
              <>
                <Link href="/profile" style={{ textDecoration: "none" }}>
                  <button
                    style={{
                      padding: "0.65rem 1.75rem",
                      backgroundColor: "transparent",
                      color: "#ffffff",
                      border: "1px solid #404040",
                      borderRadius: "6px",
                      fontSize: "1rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#2a2a2a";
                      e.currentTarget.style.borderColor = "#606060";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.borderColor = "#404040";
                    }}
                  >
                    Profile
                  </button>
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: "0.65rem 1.75rem",
                    backgroundColor: "#8B6F47",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#b7070f";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#8B6F47";
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" style={{ textDecoration: "none" }}>
                  <button
                    style={{
                      padding: "0.65rem 1.75rem",
                      backgroundColor: "transparent",
                      color: "#ffffff",
                      border: "1px solid #404040",
                      borderRadius: "6px",
                      fontSize: "1rem",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#2a2a2a";
                      e.currentTarget.style.borderColor = "#606060";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.borderColor = "#404040";
                    }}
                  >
                    Log In
                  </button>
                </Link>
                <Link href="/register" style={{ textDecoration: "none" }}>
                  <button
                    style={{
                      padding: "0.65rem 1.75rem",
                      backgroundColor: "#8B6F47",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "1rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#b7070f";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#8B6F47";
                    }}
                  >
                    Sign Up
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
