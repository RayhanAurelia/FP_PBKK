import React from "react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(4px)",
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius: "16px",
          padding: "2rem 2.5rem",
          maxWidth: "480px",
          width: "90%",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
          animation: "modalSlideIn 0.3s ease-out",
        }}
      >
        <style>
          {`
            @keyframes modalSlideIn {
              from {
                opacity: 0;
                transform: translateY(-20px) scale(0.95);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}
        </style>

        <h2
          style={{
            fontSize: "1.75rem",
            fontWeight: "700",
            color: "#8B6F47",
            margin: "0 0 0.75rem 0",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h2>

        <p
          style={{
            fontSize: "1rem",
            color: "#333",
            margin: "0 0 2rem 0",
            lineHeight: "1.6",
          }}
        >
          {message}
        </p>

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={onCancel}
            style={{
              padding: "0.75rem 1.75rem",
              fontSize: "1rem",
              fontWeight: "600",
              backgroundColor: "#fff",
              color: "#333",
              border: "2px solid #ddd",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              minWidth: "100px",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f5f5f5";
              e.currentTarget.style.borderColor = "#bbb";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#fff";
              e.currentTarget.style.borderColor = "#ddd";
            }}
          >
            Batal
          </button>

          <button
            onClick={onConfirm}
            style={{
              padding: "0.75rem 1.75rem",
              fontSize: "1rem",
              fontWeight: "600",
              backgroundColor: "#8B6F47",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s ease",
              minWidth: "120px",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#b8070f";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(139, 111, 71, 0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#8B6F47";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            Ya, Yakin
          </button>
        </div>
      </div>
    </div>
  );
}
