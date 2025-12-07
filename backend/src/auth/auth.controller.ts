// ============================================================================
// AUTH CONTROLLER
// ============================================================================
// HTTP endpoints untuk authentication (register, login, refresh, logout)
// ============================================================================

import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Patch,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UpdateProfileDto,
} from "./dto";
import { Public, CurrentUser } from "./decorators";
import { JwtAuthGuard } from "./guards";

/**
 * AuthController - Handle authentication endpoints
 *
 * Base Route: /auth
 *
 * Endpoints:
 * - POST /auth/register - User registration
 * - POST /auth/login - User login
 * - POST /auth/refresh - Refresh access token
 * - POST /auth/logout - Logout user
 * - GET /auth/profile - Get current user profile
 */
@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * ========================================================================
   * POST /auth/register - User Registration
   * ========================================================================
   *
   * Tujuan:
   * - Create new user account
   * - Return JWT tokens + user info
   *
   * Request Body:
   * {
   *   "email": "john@example.com",
   *   "password": "password123",
   *   "name": "John Doe"
   * }
   *
   * Response (201):
   * {
   *   "accessToken": "eyJhbGc...",
   *   "refreshToken": "eyJhbGc...",
   *   "user": {
   *     "id": "uuid",
   *     "email": "john@example.com",
   *     "name": "John Doe",
   *     "role": "USER",
   *     "isVerified": false,
   *     "avatar": null
   *   }
   * }
   *
   * Errors:
   * - 409 Conflict: Email already registered
   * - 400 Bad Request: Invalid input
   *
   * @Public: Tidak perlu authentication
   */
  @Public()
  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  /**
   * ========================================================================
   * POST /auth/login - User Login
   * ========================================================================
   *
   * Tujuan:
   * - Authenticate user dengan credentials
   * - Return JWT tokens + user info
   *
   * Request Body:
   * {
   *   "email": "john@example.com",
   *   "password": "password123"
   * }
   *
   * Response (200):
   * {
   *   "accessToken": "eyJhbGc...",
   *   "refreshToken": "eyJhbGc...",
   *   "user": { ... }
   * }
   *
   * Errors:
   * - 401 Unauthorized: Invalid credentials
   * - 400 Bad Request: Invalid input
   *
   * @Public: Tidak perlu authentication
   * @HttpCode(200): Login returns 200 (not 201)
   */
  @Public()
  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  /**
   * ========================================================================
   * POST /auth/refresh - Refresh Access Token
   * ========================================================================
   *
   * Tujuan:
   * - Generate new access token menggunakan refresh token
   * - User tidak perlu login ulang
   *
   * Request Body:
   * {
   *   "refreshToken": "eyJhbGc..."
   * }
   *
   * Response (200):
   * {
   *   "accessToken": "new_eyJhbGc...",
   *   "refreshToken": "new_eyJhbGc..." (optional)
   * }
   *
   * Errors:
   * - 401 Unauthorized: Invalid/expired refresh token
   *
   * Flow:
   * 1. Access token expires (after 1 hour)
   * 2. Client detect 401 response
   * 3. Client call /auth/refresh dengan refresh token
   * 4. Server validate refresh token
   * 5. Generate new access token
   * 6. Client continue dengan new access token
   *
   * @Public: Tidak perlu access token (karena expired)
   */
  @Public()
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(@Body("refreshToken") refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  /**
   * ========================================================================
   * POST /auth/logout - Logout User
   * ========================================================================
   *
   * Tujuan:
   * - Invalidate refresh token
   * - User harus login ulang untuk get new tokens
   *
   * Headers:
   * Authorization: Bearer <access_token>
   *
   * Response (200):
   * {
   *   "message": "Logged out successfully"
   * }
   *
   * Implementation:
   * - Remove refresh token dari database
   * - Client should also clear tokens dari storage
   *
   * @UseGuards(JwtAuthGuard): Require authentication
   * @CurrentUser('userId'): Extract user ID dari JWT
   */
  @UseGuards(JwtAuthGuard)
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(@CurrentUser("userId") userId: string) {
    return this.authService.logout(userId);
  }

  /**
   * ========================================================================
   * GET /auth/profile - Get Current User Profile
   * ========================================================================
   *
   * Tujuan:
   * - Get current logged-in user information
   * - Verify if token still valid
   *
   * Headers:
   * Authorization: Bearer <access_token>
   *
   * Response (200):
   * {
   *   "userId": "uuid",
   *   "email": "john@example.com",
   *   "name": "John Doe",
   *   "role": "USER",
   *   "isVerified": true,
   *   "avatar": null
   * }
   *
   * Errors:
   * - 401 Unauthorized: Invalid/expired token
   *
   * Use Case:
   * - Frontend app initialization (check if user logged in)
   * - Verify token validity
   * - Get fresh user data
   *
   * @UseGuards(JwtAuthGuard): Require authentication
   * @CurrentUser(): Get full user object dari JWT
   */
  @UseGuards(JwtAuthGuard)
  @Get("profile")
  async getProfile(@CurrentUser() user: any) {
    return user;
  }

  /**
   * ========================================================================
   * PATCH /auth/profile - Update User Profile
   * ========================================================================
   *
   * Tujuan:
   * - Update user profile information
   * - Return updated user data
   *
   * Headers:
   * Authorization: Bearer <access_token>
   *
   * Request Body (all fields optional):
   * {
   *   "name": "John Doe Updated",
   *   "gender": "male",
   *   "country": "indonesia",
   *   "language": "english",
   *   "timezone": "gmt+7",
   *   "avatar": "https://example.com/avatar.jpg"
   * }
   *
   * Response (200):
   * {
   *   "id": "uuid",
   *   "email": "john@example.com",
   *   "name": "John Doe Updated",
   *   "gender": "male",
   *   "country": "indonesia",
   *   "language": "english",
   *   "timezone": "gmt+7",
   *   "avatar": "https://example.com/avatar.jpg",
   *   "role": "USER",
   *   "isVerified": true
   * }
   *
   * Errors:
   * - 401 Unauthorized: Invalid/expired token
   * - 400 Bad Request: Invalid input
   *
   * @UseGuards(JwtAuthGuard): Require authentication
   * @CurrentUser('userId'): Extract user ID dari JWT
   */
  @UseGuards(JwtAuthGuard)
  @Patch("profile")
  async updateProfile(
    @CurrentUser("userId") userId: string,
    @Body() updateProfileDto: UpdateProfileDto
  ) {
    return this.authService.updateProfile(userId, updateProfileDto);
  }

  /**
   * ========================================================================
   * POST /auth/change-password - Change User Password
   * ========================================================================
   *
   * Tujuan:
   * - Allow user to change their password
   * - Verify current password before updating
   *
   * Headers:
   * Authorization: Bearer <access_token>
   *
   * Request Body:
   * {
   *   "currentPassword": "oldPassword123",
   *   "newPassword": "newPassword456"
   * }
   *
   * Response (200):
   * {
   *   "message": "Password changed successfully"
   * }
   *
   * Errors:
   * - 401 Unauthorized: Invalid current password
   * - 400 Bad Request: Invalid input
   *
   * @UseGuards(JwtAuthGuard): Require authentication
   * @CurrentUser('userId'): Extract user ID dari JWT
   */
  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @CurrentUser("userId") userId: string,
    @Body() body: { currentPassword: string; newPassword: string }
  ) {
    return this.authService.changePassword(
      userId,
      body.currentPassword,
      body.newPassword
    );
  }
}
