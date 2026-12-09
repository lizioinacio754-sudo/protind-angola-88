import { z } from "zod";

const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(32)
  .regex(/^[A-Za-z0-9._-]+$/);

const secureAvatarUrlSchema = z
  .string()
  .url()
  .max(2048)
  .refine((value) => value.startsWith("https://"))
  .nullable();

export const profilePreferencesSchema = z
  .record(
    z.string().trim().min(1).max(40),
    z.union([z.string().max(120), z.boolean(), z.number().finite(), z.null()]),
  )
  .refine((preferences) => Object.keys(preferences).length <= 20);

export const accountStatusSchema = z.enum(["ativo", "suspenso", "eliminacao_solicitada"]);

/** Read model assembled from the auth identity and the separate PROTIND profile record. */
export const userProfileSchema = z
  .object({
    userId: z.string().uuid(),
    fullName: z.string().trim().min(1).max(150),
    username: usernameSchema,
    displayName: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    avatarUrl: secureAvatarUrlSchema,
    createdAt: z.string().datetime({ offset: true }),
    updatedAt: z.string().datetime({ offset: true }),
    preferences: profilePreferencesSchema,
    status: accountStatusSchema,
  })
  .strict();

/** Only user-editable profile fields are accepted; identity, account status and roles are server-owned. */
export const profileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(1).max(120).optional(),
    username: usernameSchema.optional(),
    avatarUrl: secureAvatarUrlSchema.optional(),
    preferences: profilePreferencesSchema.optional(),
  })
  .strict()
  .refine((profile) => Object.keys(profile).length > 0);

export type UserProfile = z.infer<typeof userProfileSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;