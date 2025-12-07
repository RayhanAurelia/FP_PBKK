import { Module } from "@nestjs/common";
import { RecipesService } from "./recipes.service";
import { RecipesController } from "./recipes.controller";
import { PrismaService } from "../prisma.service";

/**
 * RecipesModule - Recipe feature module
 *
 * Responsibilities:
 * - Recipe CRUD operations
 * - Pagination, filter, search
 * - Owner-based authorization
 *
 * Providers:
 * - RecipesService: Business logic
 * - PrismaService: Database access
 *
 * Controllers:
 * - RecipesController: HTTP endpoints
 */
@Module({
  providers: [RecipesService, PrismaService],
  controllers: [RecipesController],
})
export class RecipesModule {}
