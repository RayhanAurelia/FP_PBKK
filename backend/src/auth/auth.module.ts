// ============================================================================
// AUTH MODULE
// ============================================================================
// Module untuk authentication: register, login, JWT, guards
// ============================================================================

import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { PrismaService } from "../prisma.service";
import { EmailModule } from "../email/email.module";

/**
 * AuthModule - Authentication module
 *
 * Responsibilities:
 * - User registration & login
 * - JWT token management
 * - Authentication guards & strategies
 * - Password hashing
 *
 * Imports:
 * - PassportModule: Passport.js integration untuk strategies
 * - JwtModule: JWT token generation & validation
 * - ConfigModule: Access environment variables
 *
 * Providers:
 * - AuthService: Business logic
 * - JwtStrategy: Passport strategy untuk JWT validation
 * - PrismaService: Database access
 *
 * Exports:
 * - JwtStrategy: Agar bisa digunakan oleh guards di module lain
 *
 * Controllers:
 * - AuthController: HTTP endpoints
 */
@Module({
  imports: [
    // ================================================================
    // PassportModule
    // ================================================================
    // Passport.js integration untuk authentication strategies
    //
    // default strategy: 'jwt'
    // Jadi @UseGuards(AuthGuard()) otomatis gunakan JWT strategy
    PassportModule.register({
      defaultStrategy: "jwt",
    }),

    // ================================================================
    // EmailModule
    // ================================================================
    // Email service untuk send welcome email, order notifications, dll
    EmailModule,

    // ================================================================
    // JwtModule
    // ================================================================
    // JWT token generation & validation
    //
    // registerAsync: Load configuration dari environment variables
    // useFactory: Function untuk create JWT config
    // inject: Dependencies untuk useFactory (ConfigService)
    //
    // Configuration:
    // - secret: JWT signing secret (JWT_SECRET)
    // - signOptions: Default options untuk sign token
    //   - expiresIn: Token expiration time (1h)
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>("JWT_SECRET") as string,
        signOptions: {
          expiresIn: (configService.get<string>("JWT_EXPIRES_IN") ||
            "1h") as any,
        },
      }),
      inject: [ConfigService],
    }),
  ],

  providers: [
    AuthService, // Authentication business logic
    JwtStrategy, // Passport JWT strategy
    PrismaService, // Database access
  ],

  controllers: [AuthController],

  // ================================================================
  // Exports
  // ================================================================
  // Export JwtStrategy agar bisa digunakan di module lain
  // Needed untuk @UseGuards(JwtAuthGuard) di module lain
  exports: [JwtStrategy, PassportModule],
})
export class AuthModule {}
