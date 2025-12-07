// ============================================================================
// ROLES GUARD
// ============================================================================
// Guard untuk check user roles (RBAC - Role Based Access Control)
// ============================================================================

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Role } from "@prisma/client";

/**
 * RolesGuard - Check if user has required role
 *
 * Tujuan:
 * - Implement Role-Based Access Control (RBAC)
 * - Restrict routes to specific roles (ADMIN, USER, etc.)
 * - Return 403 Forbidden jika user tidak punya required role
 *
 * Usage di Controller:
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles('ADMIN')
 * @Delete(':id')
 * deleteUser() {
 *   // Only ADMIN can access this
 * }
 *
 * Note:
 * - MUST use JwtAuthGuard FIRST (untuk get user info)
 * - Then RolesGuard (untuk check user role)
 *
 * Flow:
 * 1. Get required roles dari @Roles() decorator
 * 2. If no roles required, allow access
 * 3. Extract user dari request (from JwtAuthGuard)
 * 4. Check if user role matches required roles
 * 5. If match, allow access
 * 6. If not match, return 403 Forbidden
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * canActivate - Check if user has required role
   *
   * @param context - Execution context
   * @returns boolean - true = has role, false = no role
   * @throws ForbiddenException - Jika user tidak punya required role
   */
  canActivate(context: ExecutionContext): boolean {
    // 1. Get required roles dari @Roles() decorator
    // Decorator bisa di method atau class level
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>("roles", [
      context.getHandler(), // Method level
      context.getClass(), // Class level
    ]);

    // 2. If no roles specified, allow access
    // Route tidak require specific role
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Extract user dari request
    // User attached by JwtAuthGuard
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // 4. Check if user exists
    // Should not happen if JwtAuthGuard is used
    if (!user) {
      throw new ForbiddenException("User not authenticated");
    }

    // 5. Check if user role matches required roles
    // user.role: 'USER' | 'ADMIN'
    // requiredRoles: ['ADMIN'] or ['USER', 'ADMIN']
    const hasRole = requiredRoles.includes(user.role);

    // 6. Return result
    if (!hasRole) {
      throw new ForbiddenException(
        `This action requires one of the following roles: ${requiredRoles.join(
          ", "
        )}`
      );
    }

    return true;
  }
}
