import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../lib/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      
      // Actions
      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const response = await authAPI.login(credentials);
          const { user, token } = response.data;
          
          // Store token in localStorage
          localStorage.setItem('token', token);
          
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          toast.success(`Bienvenue ${user.firstName} !`);
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur de connexion';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const response = await authAPI.register(userData);
          const { user, token } = response.data;
          
          // Store token in localStorage
          localStorage.setItem('token', token);
          
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          toast.success('Inscription réussie !');
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur d\'inscription';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (error) {
          // Continue with logout even if API call fails
          console.error('Logout API error:', error);
        }
        
        // Clear local storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false 
        });
        
        toast.success('Déconnexion réussie');
      },

      updateProfile: async (profileData) => {
        set({ isLoading: true });
        try {
          const formData = new FormData();
          
          // Add text fields
          Object.keys(profileData).forEach(key => {
            if (key !== 'avatar' && profileData[key] !== undefined) {
              if (typeof profileData[key] === 'object') {
                formData.append(key, JSON.stringify(profileData[key]));
              } else {
                formData.append(key, profileData[key]);
              }
            }
          });
          
          // Add avatar file if present
          if (profileData.avatar instanceof File) {
            formData.append('avatar', profileData.avatar);
          }
          
          const response = await authAPI.updateProfile(formData);
          const { user } = response.data;
          
          set({ user, isLoading: false });
          toast.success('Profil mis à jour avec succès');
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur de mise à jour';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      changePassword: async (passwordData) => {
        set({ isLoading: true });
        try {
          await authAPI.changePassword(passwordData);
          set({ isLoading: false });
          toast.success('Mot de passe modifié avec succès');
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur de modification';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      forgotPassword: async (email) => {
        set({ isLoading: true });
        try {
          await authAPI.forgotPassword(email);
          set({ isLoading: false });
          toast.success('Email de réinitialisation envoyé');
          return { success: true };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur d\'envoi';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      resetPassword: async (token, password) => {
        set({ isLoading: true });
        try {
          const response = await authAPI.resetPassword(token, password);
          const { user, token: newToken } = response.data;
          
          // Store new token
          localStorage.setItem('token', newToken);
          
          set({ 
            user, 
            token: newToken, 
            isAuthenticated: true, 
            isLoading: false 
          });
          
          toast.success('Mot de passe réinitialisé avec succès');
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          const message = error.response?.data?.message || 'Erreur de réinitialisation';
          toast.error(message);
          return { success: false, error: message };
        }
      },

      // Check authentication status
      checkAuth: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
          set({ isAuthenticated: false, user: null, token: null });
          return false;
        }

        try {
          const response = await authAPI.getMe();
          const { user } = response.data;
          
          set({ 
            user, 
            token, 
            isAuthenticated: true 
          });
          
          return true;
        } catch (error) {
          // Token is invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          set({ 
            user: null, 
            token: null, 
            isAuthenticated: false 
          });
          return false;
        }
      },

      // Initialize auth state from localStorage
      initializeAuth: () => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        
        if (token && userStr) {
          try {
            const user = JSON.parse(userStr);
            set({ 
              user, 
              token, 
              isAuthenticated: true 
            });
          } catch (error) {
            // Invalid stored data, clear it
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      },

      // Getters
      isOwner: () => {
        const { user } = get();
        return user?.role === 'proprietaire';
      },

      isAdmin: () => {
        const { user } = get();
        return user?.role === 'admin';
      },

      isClient: () => {
        const { user } = get();
        return user?.role === 'client';
      },

      getUserFullName: () => {
        const { user } = get();
        return user ? `${user.firstName} ${user.lastName}` : '';
      },

      getUserInitials: () => {
        const { user } = get();
        if (!user) return '';
        return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
      }
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
