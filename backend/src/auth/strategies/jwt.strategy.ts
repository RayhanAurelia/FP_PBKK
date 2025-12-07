// ============================================================================
// JWT STRATEGY
// ============================================================================
// Passport strategy untuk validate JWT tokens di protected routes
// ============================================================================

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../prisma.service";

/**
 * JwtStrategy - Passport strategy untuk JWT authentication
 *
 * Tujuan:
 * - Validate JWT tokens dari Authorization header
 * - Extract user information dari token payload
 * - Attach user object ke request
 *
 * Flow:
 * 1. Extract JWT dari Authorization header: "Bearer <token>"
 * 2. Verify token signature dengan JWT_SECRET
 * 3. Decode payload
 * 4. Validate method dipanggil dengan payload
 * 5. Return user object → attached to request.user
 *
 * Usage di Controller:
 * @UseGuards(JwtAuthGuard)
 * async protectedRoute(@Request() req) {
 *   const user = req.user; // User from JWT payload
 * }
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService
  ) {
    super({
      // ================================================================
      // JWT Extraction Configuration
      // ================================================================

      /**
       * jwtFromRequest - Extract JWT dari request
       *
       * ExtractJwt.fromAuthHeaderAsBearerToken():
       * - Extract dari Authorization header
       * - Format: "Authorization: Bearer <token>"
       * - Returns: <token> (without "Bearer " prefix)
       *
       * Client-side example:
       * fetch('/api/protected', {
       *   headers: {
       *     'Authorization': `Bearer ${accessToken}`
       *   }
       * })
       */
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      /**
       * ignoreExpiration - Ignore expired tokens?
       *
       * false (recommended):
       * - Expired tokens akan di-reject
       * - Client harus refresh token
       * - Better security
       *
       * true (NOT recommended):
       * - Accept expired tokens
       * - Security risk!
       */
      ignoreExpiration: false,

      /**
       * secretOrKey - JWT signing secret
       *
       * Harus sama dengan secret yang digunakan untuk sign token
       * Diambil dari environment variable JWT_SECRET
       *
       * Security:
       * - Never hardcode secret!
       * - Use environment variables
       * - Different secrets for dev/staging/prod
       */
      secretOrKey: configService.get<string>("JWT_SECRET") as string,
    });
  }

  /**
   * ========================================================================
   * VALIDATE - Validate JWT payload
   * ========================================================================
   *
   * Method ini dipanggil SETELAH JWT signature sudah diverify
   *
   * Purpose:
   * - Additional validation (e.g., check if user still exists)
   * - Load additional user data dari database
   * - Return user object yang akan di-attach ke request
   *
   * @param payload - Decoded JWT payload
   *   Structure:
   *   {
   *     sub: userId,    // User ID
   *     email: email,   // User email
   *     role: role,     // User role
   *     iat: timestamp, // Issued at
   *     exp: timestamp  // Expiration
   *   }
   *
   * @returns User object (will be attached to request.user)
   * @throws UnauthorizedException - Jika user tidak ditemukan
   *
   * Flow:
   * 1. Extract userId dari payload.sub
   * 2. Find user di database
   * 3. Check if user exists dan active
   * 4. Return user object
   *
   * Return value akan available di:
   * - req.user (Express)
   * - @Request() decorator
   * - @CurrentUser() custom decorator
   */
  async validate(payload: any) {
    // Extract user ID dari payload
    // 'sub' adalah standard JWT claim untuk subject (user ID)
    const userId = payload.sub;

    // Find user di database
    // Why query database?
    // - User might be deleted
    // - User might be banned/suspended
    // - Need fresh user data (role might changed)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        gender: true,
        country: true,
        language: true,
        timezone: true,
        role: true,
        isVerified: true,
        avatar: true,
        createdAt: true,
        // Don't select password!
      },
    });

    // User not found = Invalid token
    // This can happen if:
    // - User was deleted after token issued
    // - User ID dalam token tidak valid
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    // Optional: Additional checks
    // Uncomment jika ingin implement:

    // if (!user.isVerified) {
    //   throw new UnauthorizedException('Email not verified');
    // }

    // if (user.isBanned) {
    //   throw new UnauthorizedException('User is banned');
    // }

    // Return user object
    // This will be available as req.user di controllers
    return {
      userId: user.id,
      email: user.email,
      username: user.username,
      gender: user.gender,
      country: user.country,
      language: user.language,
      timezone: user.timezone,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };
  }
}
