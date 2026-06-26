import { supabase } from "@/lib/supabase";

export const authRepository = {
  signInWithPassword(email: string, password: string) {
    return supabase.auth.signInWithPassword({ email, password });
  },
  signUpWithPassword(email: string, password: string, metadata?: Record<string, unknown>) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: metadata,
      },
    });
  },
  signInWithGoogle() {
    return supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/app/dashboard` },
    });
  },
  resetPassword(email: string) {
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
  },
  updatePassword(newPassword: string) {
    return supabase.auth.updateUser({ password: newPassword });
  },
  signOut() {
    return supabase.auth.signOut();
  },
};
