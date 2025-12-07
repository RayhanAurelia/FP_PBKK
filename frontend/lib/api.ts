// ============================================================================
// API CLIENT - Axios Instance dengan Interceptors
// ============================================================================
// Centralized API client untuk semua HTTP requests ke backend
//
// Features:
// ✅ Automatic JWT token injection di headers
// ✅ Token refresh on 401 errors
// ✅ Request/Response logging untuk debugging
// ✅ Error handling & retry logic
// ✅ Type-safe responses
//
// Configuration:
// - Base URL: http://localhost:3000 (backend)
// - Headers: Content-Type application/json
// - Authorization: Bearer token dari localStorage
//
// Interceptors:
//
// 1. Request Interceptor:
//    - Ambil accessToken dari localStorage
//    - Attach ke Authorization header
//    - Log request untuk debugging
//
// 2. Response Interceptor:
//    - Log successful responses
//    - Catch 401 errors (token expired)
//    - Attempt token refresh
//    - Retry original request dengan new token
//    - Logout jika refresh gagal
//
// Usage di Components:
// ```typescript
// import api from '@/lib/api';
//
// // GET request
// const response = await api.get('/products');
//
// // POST request
// const response = await api.post('/cart/items', { productId, quantity });
//
// // Authenticated request (token auto-injected)
// const response = await api.get('/orders');
// ```
//
// Token Flow:
// 1. User login → save accessToken & refreshToken
// 2. Every request → inject accessToken
// 3. If 401 → try refresh token
// 4. If refresh success → retry request
// 5. If refresh fail → logout user
// ============================================================================

import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor untuk menambahkan token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log("🔑 Request with token to:", config.url);
      } else {
        console.log("📤 Request without token to:", config.url);
      }
    }
    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor untuk handle token expired
api.interceptors.response.use(
  (response) => {
    console.log(
      "✅ Response from:",
      response.config.url,
      "Status:",
      response.status
    );
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error("❌ API Error:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data,
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log("🔄 Attempting token refresh...");
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("refreshToken", newRefreshToken);

          console.log("✅ Token refreshed successfully");

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error("❌ Token refresh failed:", refreshError);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
