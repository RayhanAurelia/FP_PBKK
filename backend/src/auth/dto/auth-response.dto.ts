// ============================================================================
// AUTH RESPONSE DTO
// ============================================================================
// DTO untuk standardize response dari auth endpoints
// ============================================================================

import { Role } from "@prisma/client";

/**
 * AuthResponseDto - Response structure untuk authentication endpoints
 *
 * Tujuan: Consistent response format untuk login & register
 *
 * Response ini akan dikirim ke client setelah successful authentication
 */
export class AuthResponseDto {
  /**
   * Access Token (JWT)
   *
   * Kegunaan:
   * - Short-lived token (1 hour)
   * - Digunakan untuk authenticate API requests
   * - Di-attach di Authorization header: "Bearer <token>"
   *
   * Security:
   * - Signed dengan JWT_SECRET
   * - Contains user payload (id, email, role)
   * - Expires in 1 hour
   */
  accessToken: string;

  /**
   * Refresh Token (JWT)
   *
   * Kegunaan:
   * - Long-lived token (7 days)
   * - Digunakan untuk generate new access token
   * - Store di database (hashed) untuk validation
   *
   * Security:
   * - Signed dengan JWT_REFRESH_SECRET (different from access)
   * - Stored in database untuk server-side validation
   * - Can be revoked (logout)
   * - Expires in 7 days
   */
  refreshToken: string;

  /**
   * User Information
   *
   * Data user yang baru login/register
   * Client bisa store ini di state management (Redux, Context, etc)
   */
  user: {
    /**
     * User ID (UUID)
     * Primary key dari database
     */
    id: string;

    /**
     * Email address
     * Unique identifier untuk login
     */
    email: string;

    /**
     * Username
     * Display name di UI and unique identifier
     */
    username: string;

    /**
     * User role
     * Enum: 'USER' | 'ADMIN'
     *
     * Kegunaan:
     * - Determine user permissions
     * - Frontend routing (admin pages, etc)
     * - Backend authorization
     */
    role: Role;

    /**
     * Email verification status
     *
     * true: Email sudah diverifikasi
     * false: Belum verifikasi (might restrict some features)
     */
    isVerified: boolean;

    /**
     * Avatar URL
     *
     * Optional: Path ke user avatar image
     * null jika belum upload avatar
     *
     * Example: "/uploads/avatars/uuid-filename.jpg"
     */
    avatar: string | null;
  };
}

/**
 * RefreshResponseDto - Response untuk refresh token endpoint
 *
 * Ketika access token expires, client bisa request new access token
 * menggunakan refresh token tanpa perlu login ulang
 */
export class RefreshResponseDto {
  /**
   * New Access Token
   *
   * Fresh JWT access token dengan expiration baru (1 hour)
   * Client replace old access token dengan yang baru ini
   */
  accessToken: string;

  /**
   * Optional: New Refresh Token
   *
   * Jika implement refresh token rotation:
   * - Generate new refresh token setiap kali refresh
   * - Invalidate old refresh token
   * - Better security (prevent refresh token theft)
   */
  refreshToken?: string;
}
