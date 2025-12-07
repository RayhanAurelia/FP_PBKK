// ============================================================================
// UPDATE PROFILE DTO
// ============================================================================
// Validation untuk update user profile
// ============================================================================

import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
} from "class-validator";

/**
 * UpdateProfileDto - Data untuk update user profile
 *
 * Fields:
 * - username: Username (optional)
 * - gender: User gender (optional)
 * - country: User country (optional)
 * - language: User language preference (optional)
 * - timezone: User timezone (optional)
 * - avatar: Avatar URL (optional, handled by upload service)
 *
 * Semua fields optional karena user bisa update partial data
 */
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(3, { message: "Username must be at least 3 characters" })
  @MaxLength(30, { message: "Username must not exceed 30 characters" })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: "Username can only contain letters, numbers, and underscores",
  })
  username?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsString()
  avatar?: string;
}
