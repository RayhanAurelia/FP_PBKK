// ============================================================================
// AUTH SERVICE
// ============================================================================
// Service untuk handle authentication logic: register, login, JWT generation
// ============================================================================

import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma.service";
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  UpdateProfileDto,
} from "./dto";
import { EmailService } from "../email/email.service";

/**
 * AuthService - Business logic untuk authentication
 *
 * Responsibilities:
 * 1. User Registration dengan password hashing
 * 2. User Login dengan credential verification
 * 3. JWT token generation (access & refresh)
 * 4. Token refresh mechanism
 * 5. Password validation
 */
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService
  ) {}

  /**
   * ========================================================================
   * REGISTER - Create new user account
   * ========================================================================
   *
   * Flow:
   * 1. Check if email already exists
   * 2. Hash password dengan bcrypt
   * 3. Create user di database
   * 4. Generate JWT tokens
   * 5. Store refresh token (hashed) di database
   * 6. Return tokens + user info
   *
   * @param registerDto - User registration data (email, password, name)
   * @returns AuthResponseDto - Tokens + user info
   * @throws ConflictException - Jika email sudah terdaftar
   */
  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, username } = registerDto;

    // 1. Check if user already exists (email or username)
    const existingEmail = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw new ConflictException("Email already registered");
    }

    const existingUsername = await this.prisma.user.findUnique({
      where: { username },
    });

    if (existingUsername) {
      throw new ConflictException("Username already taken");
    }

    // 2. Hash password
    // bcrypt.hash(password, saltRounds)
    // saltRounds = 10: Balance between security & performance
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Create user in database
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        role: "USER", // Default role
        isVerified: false, // Require email verification
      },
    });

    // 4. Generate JWT tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // 5. Store refresh token (hashed) in database
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // 6. Send welcome email (non-blocking)
    // Don't await to prevent registration delay
    // Email errors are logged but don't fail registration
    this.emailService
      .sendWelcomeEmail(user.email, user.username)
      .catch((err) => {
        console.error("Failed to send welcome email:", err);
      });

    // 7. Return response
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
    };
  }

  /**
   * ========================================================================
   * LOGIN - Authenticate user and generate tokens
   * ========================================================================
   *
   * Flow:
   * 1. Find user by email
   * 2. Verify password dengan bcrypt.compare
   * 3. Generate new JWT tokens
   * 4. Update refresh token di database
   * 5. Return tokens + user info
   *
   * @param loginDto - Login credentials (email, password)
   * @returns AuthResponseDto - Tokens + user info
   * @throws UnauthorizedException - Jika credentials invalid
   */
  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { identifier, password } = loginDto;

    // 1. Find user by email or username
    // Check if identifier is email format
    const isEmail = identifier.includes("@");

    const user = await this.prisma.user.findFirst({
      where: isEmail ? { email: identifier } : { username: identifier },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // 2. Verify password
    // bcrypt.compare(plainPassword, hashedPassword)
    // Returns true if match, false otherwise
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    // 3. Generate JWT tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // 4. Update refresh token in database
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // 5. Return response
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
    };
  }

  /**
   * ========================================================================
   * REFRESH TOKEN - Generate new access token
   * ========================================================================
   *
   * Flow:
   * 1. Verify refresh token (JWT signature)
   * 2. Find user by ID dari token payload
   * 3. Compare refresh token dengan stored token di database
   * 4. Generate new access token
   * 5. Optional: Generate new refresh token (token rotation)
   *
   * @param refreshToken - Current refresh token
   * @returns New access token (and optionally new refresh token)
   * @throws UnauthorizedException - Jika token invalid atau expired
   */
  async refreshToken(refreshToken: string) {
    try {
      // 1. Verify refresh token
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      });

      // 2. Find user
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.refreshToken) {
        throw new UnauthorizedException("Invalid refresh token");
      }

      // 3. Verify stored refresh token
      const isRefreshTokenValid = await bcrypt.compare(
        refreshToken,
        user.refreshToken
      );

      if (!isRefreshTokenValid) {
        throw new UnauthorizedException("Invalid refresh token");
      }

      // 4. Generate new tokens
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      // 5. Update refresh token
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }
  }

  /**
   * ========================================================================
   * LOGOUT - Invalidate refresh token
   * ========================================================================
   *
   * Menghapus refresh token dari database
   * Setelah logout, user tidak bisa refresh access token lagi
   * Harus login ulang untuk generate new tokens
   *
   * @param userId - User ID yang akan logout
   */
  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    return { message: "Logged out successfully" };
  }

  /**
   * ========================================================================
   * GENERATE TOKENS - Create JWT access & refresh tokens
   * ========================================================================
   *
   * JWT Payload Structure:
   * {
   *   sub: userId,      // Subject (standard JWT claim)
   *   email: email,     // User email
   *   role: role        // User role untuk authorization
   * }
   *
   * Access Token:
   * - Short-lived (1 hour)
   * - Used untuk authenticate API requests
   * - Signed dengan JWT_SECRET
   *
   * Refresh Token:
   * - Long-lived (7 days)
   * - Used untuk generate new access token
   * - Signed dengan JWT_REFRESH_SECRET (different!)
   *
   * @param userId - User ID
   * @param email - User email
   * @param role - User role
   * @returns Object with accessToken and refreshToken
   */
  private async generateTokens(userId: string, email: string, role: string) {
    // JWT payload
    const payload = {
      sub: userId, // 'sub' is standard JWT claim for subject (user ID)
      email,
      role,
    };

    // Generate access token
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>("JWT_SECRET") as string,
      expiresIn: (this.configService.get<string>("JWT_EXPIRES_IN") ||
        "1h") as any,
    });

    // Generate refresh token
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>("JWT_REFRESH_SECRET") as string,
      expiresIn: (this.configService.get<string>("JWT_REFRESH_EXPIRES_IN") ||
        "7d") as any,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * ========================================================================
   * UPDATE REFRESH TOKEN - Store hashed refresh token in database
   * ========================================================================
   *
   * Security Practice:
   * - Never store plain refresh token
   * - Always hash before storing
   * - Compare hashed version saat refresh
   *
   * Kenapa hash refresh token?
   * - Jika database breach, attacker tidak bisa gunakan token
   * - Similar concept dengan password hashing
   *
   * @param userId - User ID
   * @param refreshToken - Plain refresh token to hash and store
   */
  private async updateRefreshToken(userId: string, refreshToken: string) {
    // Hash refresh token before storing
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashedRefreshToken },
    });
  }

  /**
   * ========================================================================
   * UPDATE PROFILE - Update user profile information
   * ========================================================================
   *
   * Flow:
   * 1. Find user by ID
   * 2. Update user data dengan fields yang diberikan
   * 3. Return updated user info (without password)
   *
   * @param userId - User ID from JWT token
   * @param updateProfileDto - Profile data to update
   * @returns Updated user object
   * @throws NotFoundException - Jika user tidak ditemukan
   */
  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    // 1. Check if user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new NotFoundException("User not found");
    }

    // 2. Check if username is being updated and is already taken
    if (
      updateProfileDto.username &&
      updateProfileDto.username !== existingUser.username
    ) {
      const usernameExists = await this.prisma.user.findUnique({
        where: { username: updateProfileDto.username },
      });

      if (usernameExists) {
        throw new ConflictException("Username already taken");
      }
    }

    // 3. Update user profile
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...updateProfileDto,
      },
      select: {
        id: true,
        email: true,
        username: true,
        gender: true,
        country: true,
        language: true,
        timezone: true,
        avatar: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  /**
   * ========================================================================
   * Change Password
   * ========================================================================
   *
   * Tujuan:
   * - Allow user to change their password
   * - Verify current password before updating
   *
   * Flow:
   * 1. Find user by ID
   * 2. Verify current password
   * 3. Hash new password
   * 4. Update password in database
   *
   * Errors:
   * - 404 Not Found: User tidak ditemukan
   * - 401 Unauthorized: Current password salah
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    // 1. Find user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    // 2. Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Current password is incorrect");
    }

    // 3. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 4. Update password
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: "Password changed successfully" };
  }
}
