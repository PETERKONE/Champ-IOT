// src/hooks/useAuth.js
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, loading, error, login, register, logout, updateUser } = useAuthStore();

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout,
    updateUser
  };
};