interface ToastProps {
  message: string;
  type?: "error" | "success" | "warning" | "info";
  onClose: () => void;
}

export default function Toast({
  message,
  type = "error",
  onClose,
}: ToastProps) {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        animation: "fadeIn 0.2s ease-out",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "24px",
          padding: "3rem 2.5rem",
          maxWidth: "480px",
          width: "90%",
          position: "relative",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
          animation: "slideUp 0.3s ease-out",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1.25rem",
            right: "1.25rem",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: "0.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#9ca3af",
            transition: "color 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#4b5563";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#9ca3af";
          }}
          aria-label="Close"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Title */}
        <h2
          style={{
            fontSize: "1.75rem",
            fontWeight: "700",
            color: type === "success" ? "#10b981" : "#ef4444",
            marginBottom: "1rem",
            textAlign: "center",
            letterSpacing: "-0.025em",
          }}
        >
          {type === "success" ? "Success!" : "Oops!"}
        </h2>

        {/* Message */}
        <p
          style={{
            fontSize: "1rem",
            color: "#4b5563",
            textAlign: "center",
            lineHeight: "1.6",
            marginBottom: "2rem",
          }}
        >
          {message}
        </p>

        {/* Action Button */}
        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: "1rem",
            fontSize: "1rem",
            fontWeight: "600",
            color: "#ffffff",
            backgroundColor: type === "success" ? "#10b981" : "#ef4444",
            border: "none",
            borderRadius: "12px",
            cursor: "pointer",
            transition: "all 0.2s ease",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              type === "success" ? "#059669" : "#dc2626";
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor =
              type === "success" ? "#10b981" : "#ef4444";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          OK, GOT IT
        </button>
      </div>
    </div>
  );
}
