import { authRepository } from "@/repositories/auth.repo";

export const authService = {
  async login(email: string, password: string) {
    const { data, error } = await authRepository.signInWithPassword(email, password);
    if (error) throw error;
    return data;
  },
  async signup(email: string, password: string, fullName: string) {
    const { data, error } = await authRepository.signUpWithPassword(email, password, {
      full_name: fullName,
    });
    if (error) throw error;
    return data;
  },
  async loginWithGoogle() {
    const { data, error } = await authRepository.signInWithGoogle();
    if (error) throw error;
    return data;
  },
  async requestPasswordReset(email: string) {
    const { error } = await authRepository.resetPassword(email);
    if (error) throw error;
  },
  async updatePassword(newPassword: string) {
    const { error } = await authRepository.updatePassword(newPassword);
    if (error) throw error;
  },
  async logout() {
    const { error } = await authRepository.signOut();
    if (error) throw error;
  },
};
