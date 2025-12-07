// ============================================================================
// PUBLIC DECORATOR
// ============================================================================
// Mark routes as public (tidak perlu authentication)
// ============================================================================

import { SetMetadata } from "@nestjs/common";

/**
 * @Public() - Decorator untuk mark routes sebagai public
 *
 * Tujuan:
 * - Allow access tanpa authentication
 * - Bypass JwtAuthGuard
 *
 * Usage:
 * @Public()
 * @Post('login')
 * login(@Body() loginDto: LoginDto) {
 *   return this.authService.login(loginDto);
 * }
 *
 * Routes yang biasanya public:
 * - POST /auth/register
 * - POST /auth/login
 * - GET /recipes (public recipes list)
 * - GET /recipes/:id (recipe detail)
 *
 * Implementation:
 * - Set metadata 'isPublic' = true
 * - JwtAuthGuard will check this metadata
 * - If true, skip JWT validation
 */
export const Public = () => SetMetadata("isPublic", true);
