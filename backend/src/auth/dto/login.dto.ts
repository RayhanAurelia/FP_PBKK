// ============================================================================
// LOGIN DTO
// ============================================================================
// DTO untuk validasi input saat user login
// ============================================================================

import { IsNotEmpty, IsString, MinLength } from "class-validator";

/**
 * LoginDto - Data Transfer Object untuk user login
 *
 * Tujuan: Validate input credentials
 *
 * Flow:
 * 1. User submit identifier (email or username) & password
 * 2. DTO validates format
 * 3. AuthService verify credentials
 * 4. Return JWT tokens jika valid
 */
export class LoginDto {
  /**
   * Identifier - Email or Username
   *
   * Validation:
   * - @IsString(): Must be string
   * - @MinLength(3): Minimum 3 characters
   * - @IsNotEmpty(): Required field
   *
   * Example: "john@example.com" or "john_doe"
   */
  @IsString()
  @MinLength(3, { message: "Email or username must be at least 3 characters" })
  @IsNotEmpty({ message: "Email or username is required" })
  identifier: string;

  /**
   * Password
   *
   * Validation:
   * - @IsString(): Must be string
   * - @IsNotEmpty(): Required field
   *
   * Note: Password akan di-compare dengan hashed password di database
   */
  @IsString()
  @IsNotEmpty({ message: "Password is required" })
  password: string;
}
