// ============================================================================
// JWT AUTH GUARD
// ============================================================================
// Guard untuk protect routes yang membutuhkan authentication
// ============================================================================

import { Injectable, ExecutionContext } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";

/**
 * JwtAuthGuard - Protect routes dengan JWT authentication
 *
 * Tujuan:
 * - Check if request has valid JWT token
 * - Reject unauthorized requests
 * - Allow public routes dengan @Public() decorator
 *
 * Usage di Controller:
 * @UseGuards(JwtAuthGuard)
 * @Get('profile')
 * getProfile(@Request() req) {
 *   return req.user; // User dari JWT token
 * }
 *
 * Flow:
 * 1. Check if route is public (@Public decorator)
 * 2. If public, allow without authentication
 * 3. If protected, extract JWT dari Authorization header
 * 4. Validate JWT menggunakan JwtStrategy
 * 5. If valid, attach user ke request dan allow access
 * 6. If invalid, return 401 Unauthorized
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * canActivate - Determine if request can proceed
   *
   * @param context - Execution context (contains request info)
   * @returns boolean - true = allow, false = reject
   *
   * Override untuk support @Public() decorator:
   * - Routes dengan @Public() tidak perlu authentication
   * - Berguna untuk login, register, public content
   */
  canActivate(
    context: ExecutionContext
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>("isPublic", [
      context.getHandler(),
      context.getClass(),
    ]);

    // If public, skip authentication
    if (isPublic) {
      return true;
    }

    // If not public, proceed dengan JWT validation
    // This calls JwtStrategy.validate()
    return super.canActivate(context);
  }
}
