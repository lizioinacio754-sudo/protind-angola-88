import { describe, expect, it } from "vitest";
import { profileUpdateSchema, userProfileSchema } from "@/lib/profile.contracts";

const validProfile = {
  userId: "550e8400-e29b-41d4-a716-446655440000",
  fullName: "Ana Maria Silva",
  username: "ana_silva",
  displayName: "Ana Silva",
  email: "ana@example.ao",
  avatarUrl: "https://images.example.ao/profile/ana.jpg",
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-02T10:00:00.000Z",
  preferences: { email_notifications: true },
  status: "ativo",
} as const;

describe("User profile contracts", () => {
  it("accepts the required individual profile fields", () => {
    expect(userProfileSchema.parse(validProfile)).toMatchObject({
      userId: validProfile.userId,
      username: validProfile.username,
      email: validProfile.email,
      status: "ativo",
    });
  });

  it("allows an optional photograph and preferences", () => {
    expect(
      userProfileSchema.parse({ ...validProfile, avatarUrl: null, preferences: {} }).avatarUrl,
    ).toBeNull();
    expect(profileUpdateSchema.parse({ displayName: "Ana" })).toEqual({ displayName: "Ana" });
  });

  it.each(["a", "has spaces", "bad/name", "<script>"])(
    "rejects an invalid username: %s",
    (username) => {
      expect(profileUpdateSchema.safeParse({ username }).success).toBe(false);
    },
  );

  it("requires secure HTTPS avatar addresses", () => {
    expect(profileUpdateSchema.safeParse({ avatarUrl: "http://images.example.ao/a.jpg" }).success)
      .toBe(false);
    expect(
      profileUpdateSchema.parse({ avatarUrl: "https://images.example.ao/a.jpg" }).avatarUrl,
    ).toBe("https://images.example.ao/a.jpg");
  });

  it.each(["email", "userId", "status", "role", "createdAt"])(
    "rejects client attempts to set server-owned field %s",
    (field) => {
      const input: Record<string, unknown> = { displayName: "Ana", [field]: "attacker-value" };
      expect(profileUpdateSchema.safeParse(input).success).toBe(false);
    },
  );

  it("rejects empty updates and unknown profile data", () => {
    expect(profileUpdateSchema.safeParse({}).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ displayName: "Ana", phone: "123" }).success).toBe(false);
  });
});