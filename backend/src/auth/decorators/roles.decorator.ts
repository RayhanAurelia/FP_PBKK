// ============================================================================
// ROLES DECORATOR
// ============================================================================
// Specify required roles untuk access route
// ============================================================================

import { SetMetadata } from "@nestjs/common";
import { Role } from "@prisma/client";

/**
 * @Roles() - Decorator untuk specify required roles
 *
 * Tujuan:
 * - Implement Role-Based Access Control (RBAC)
 * - Restrict routes to specific roles
 * - Work together dengan RolesGuard
 *
 * Usage:
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * @Roles('ADMIN')
 * @Delete('users/:id')
 * deleteUser() {
 *   // Only ADMIN can access
 * }
 *
 * Multiple Roles:
 * @Roles('USER', 'ADMIN')
 * @Get('profile')
 * getProfile() {
 *   // Both USER and ADMIN can access
 * }
 *
 * Implementation:
 * - Set metadata 'roles' dengan array of roles
 * - RolesGuard will check this metadata
 * - Compare dengan user.role dari JWT
 * - Allow if match, return 403 if not
 *
 * @param roles - One or more roles (USER, ADMIN)
 */
export const Roles = (...roles: Role[]) => SetMetadata("roles", roles);
