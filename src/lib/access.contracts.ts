import { z } from "zod";

// Descriptive preparation only. Never use this catalogue as authorization.
export const accessRoleSchema = z.enum([
  "administrador",
  "gestor",
  "tecnico",
  "investigador",
  "estudante",
  "utilizador",
  "denunciante",
]);
export type AccessRole = z.infer<typeof accessRoleSchema>;
export const accessProfiles = {
  administrador: { label: "Administrador", enabled: false },
  gestor: { label: "Gestor", enabled: false },
  tecnico: { label: "Técnico", enabled: false },
  investigador: { label: "Investigador", enabled: false },
  estudante: { label: "Estudante", enabled: false },
  utilizador: { label: "Utilizador", enabled: false },
  denunciante: { label: "Denunciante", enabled: false },
} as const satisfies Record<AccessRole, { label: string; enabled: false }>;
// Permissions are intentionally unspecified; names grant no access.
// Actual role assignments require verified auth and trusted server-side storage.