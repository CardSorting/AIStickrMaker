import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";
import { ValidationError } from "./error-handler";

export const validateRequest = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map((err) => ({
          path: err.path.join("."),
          message: err.message,
        }));
        throw new ValidationError(JSON.stringify(validationErrors));
      }
      next(error);
    }
  };
};

// Common validation schemas
import { z } from "zod";

export const schemas = {
  // UUID parameter validation
  uuidParam: z.object({
    params: z.object({
      id: z.string().uuid("Invalid UUID format"),
    }),
  }),

  // Pagination query validation
  pagination: z.object({
    query: z.object({
      page: z.string().regex(/^\d+$/).transform(Number).optional(),
      limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    }),
  }),

  // Category validation
  category: z.object({
    body: z.object({
      name: z.string().min(1, "Category name is required").max(50),
      description: z.string().max(200).optional(),
    }),
  }),

  // Tag validation
  tag: z.object({
    body: z.object({
      name: z.string().min(1, "Tag name is required").max(30),
    }),
  }),

  // Sticker generation validation
  stickerGeneration: z.object({
    body: z.object({
      prompt: z.string().min(1, "Prompt is required").max(1000),
    }),
  }),

  // Profile update validation
  profileUpdate: z.object({
    body: z.object({
      bio: z.string().max(500).optional(),
      avatarUrl: z.string().url().optional(),
    }),
  }),

  // Feed filters validation
  feedFilters: z.object({
    query: z.object({
      categories: z.string().transform(s => s.split(",")).optional(),
      tags: z.string().transform(s => s.split(",")).optional(),
      publishedOnly: z.enum(["true", "false"]).transform(s => s === "true").optional(),
    }),
  }),

  // Sticker categorization validation
  stickerCategorization: z.object({
    body: z.object({
      categoryIds: z.array(z.string().uuid("Invalid category UUID")),
    }),
  }),

  // Sticker tagging validation
  stickerTagging: z.object({
    body: z.object({
      tagNames: z.array(z.string().min(1).max(30)),
    }),
  }),
};
