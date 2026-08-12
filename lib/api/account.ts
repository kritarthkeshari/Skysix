import { apiFetch } from "@/lib/api/client";
import { AuthUser } from "@/components/auth/AuthProvider";

export async function updateProfile(input: { name?: string; phone?: string; avatarUrl?: string }): Promise<AuthUser> {
  const data = await apiFetch<{ user: AuthUser }>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function changePassword(input: { currentPassword: string; newPassword: string }): Promise<void> {
  await apiFetch("/api/auth/change-password", { method: "POST", body: JSON.stringify(input) });
}
