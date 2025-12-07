// ============================================================================
// CURRENT USER DECORATOR
// ============================================================================
// Extract current user dari request (custom decorator)
// ============================================================================

import { createParamDecorator, ExecutionContext } from "@nestjs/common";

/**
 * @CurrentUser() - Custom decorator untuk extract user dari request
 *
 * Tujuan:
 * - Cleaner way untuk get current user
 * - Alternative dari @Request() req dan req.user
 * - Type-safe user object
 *
 * Usage:
 * @UseGuards(JwtAuthGuard)
 * @Get('profile')
 * getProfile(@CurrentUser() user) {
 *   return user; // User object dari JWT
 * }
 *
 * @CurrentUser('userId') - Get specific property
 * @Get('my-recipes')
 * getMyRecipes(@CurrentUser('userId') userId: string) {
 *   return this.recipeService.findByAuthor(userId);
 * }
 *
 * Comparison:
 *
 * Without decorator:
 * getProfile(@Request() req) {
 *   const user = req.user;
 *   const userId = req.user.userId;
 * }
 *
 * With decorator:
 * getProfile(@CurrentUser() user) {
 *   // user object ready
 * }
 * getProfile(@CurrentUser('userId') userId: string) {
 *   // userId ready
 * }
 *
 * Implementation:
 * - Extract user dari request.user (set by JwtAuthGuard)
 * - If data param specified, return specific property
 * - If no param, return full user object
 */
export const CurrentUser = createParamDecorator(
  (data: string | undefined, context: ExecutionContext) => {
    // Get request object
    const request = context.switchToHttp().getRequest();

    // Get user dari request (attached by JwtAuthGuard)
    const user = request.user;

    // If specific property requested, return it
    // Example: @CurrentUser('userId') → return user.userId
    if (data) {
      return user?.[data];
    }

    // Return full user object
    // Example: @CurrentUser() → return full user
    return user;
  }
);
