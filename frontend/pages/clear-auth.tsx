import { useEffect } from "react";
import { useRouter } from "next/router";

/**
 * Utility page to clear authentication data from localStorage
 * Access this page at /clear-auth to reset authentication state
 */
export default function ClearAuth() {
  const router = useRouter();

  useEffect(() => {
    // Clear all auth-related items from localStorage
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");

    // Optional: Clear all localStorage
    // localStorage.clear();

    console.log("✅ Authentication data cleared from localStorage");

    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push("/login");
    }, 2000);
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center", maxWidth: "500px", padding: "2rem" }}>
        <div
          style={{
            fontSize: "3rem",
            marginBottom: "1rem",
          }}
        >
          🔄
        </div>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: "bold",
            marginBottom: "1rem",
            color: "#8B6F47",
          }}
        >
          Clearing Authentication Data
        </h1>
        <p style={{ color: "#888", marginBottom: "1.5rem" }}>
          Removing stored tokens and session data...
        </p>
        <div
          style={{
            padding: "1rem",
            backgroundColor: "#1a1a1a",
            borderRadius: "8px",
            border: "1px solid #333",
          }}
        >
          <p style={{ fontSize: "0.875rem", color: "#aaa", margin: 0 }}>
            ✓ Access Token cleared
            <br />
            ✓ Refresh Token cleared
            <br />✓ User data cleared
          </p>
        </div>
        <p
          style={{
            marginTop: "1.5rem",
            fontSize: "0.875rem",
            color: "#666",
          }}
        >
          Redirecting to login page...
        </p>
      </div>
    </div>
  );
}
