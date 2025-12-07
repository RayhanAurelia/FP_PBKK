// ============================================================================
// REGISTER DTO
// ============================================================================
// DTO untuk validasi input saat user registrasi
// Menggunakan class-validator decorators untuk automatic validation
// ============================================================================

import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";

/**
 * RegisterDto - Data Transfer Object untuk user registration
 *
 * Tujuan: Validate dan type-safe input dari request body
 *
 * Validation Rules:
 * - email: Must be valid email format
 * - password: Min 8 characters (security requirement)
 * - name: Min 2 characters, Max 50 characters
 */
export class RegisterDto {
  /**
   * Email address untuk login
   *
   * Validation:
   * - @IsEmail(): Harus format email valid (user@domain.com)
   * - @IsNotEmpty(): Tidak boleh kosong
   *
   * Example: "john@example.com"
   */
  @IsEmail({}, { message: "Email must be a valid email address" })
  @IsNotEmpty({ message: "Email is required" })
  email: string;

  /**
   * Password untuk authentication
   *
   * Validation:
   * - @MinLength(8): Minimum 8 characters untuk security
   * - @IsNotEmpty(): Tidak boleh kosong
   *
   * Note: Password akan di-hash dengan bcrypt sebelum disimpan
   *
   * Example: "securePass123"
   */
  @IsString()
  @MinLength(8, { message: "Password must be at least 8 characters long" })
  @IsNotEmpty({ message: "Password is required" })
  password: string;

  /**
   * Username untuk login dan display
   *
   * Validation:
   * - @MinLength(3): Minimum 3 characters
   * - @MaxLength(30): Maximum 30 characters
   * - @Matches(): Only alphanumeric and underscore
   * - @IsNotEmpty(): Tidak boleh kosong
   *
   * Example: "john_doe123"
   */
  @IsString()
  @MinLength(3, { message: "Username must be at least 3 characters long" })
  @MaxLength(30, { message: "Username must not exceed 30 characters" })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: "Username can only contain letters, numbers, and underscores",
  })
  @IsNotEmpty({ message: "Username is required" })
  username: string;
}
