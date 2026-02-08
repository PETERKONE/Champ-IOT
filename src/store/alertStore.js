// src/store/alertStore.js
import { create } from 'zustand';
import api from '../services/api';
import storageService from '../services/storages';

export const useAlertStore = create((set, get) => ({
  alerts: [],
  unreadCount: 0,
  loading: false,

  fetchAlerts: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/alerts');
      const alerts = response.data.alerts;
      const unreadCount = response.data.pagination.unreadCount;
      
      set({ alerts, unreadCount, loading: false });
      
      // Cache
      await storageService.saveAlerts(alerts);
      
      return alerts;
    } catch (error) {
      // Load from cache if offline
      if (!navigator.onLine) {
        const cached = await storageService.getAlerts();
        set({ alerts: cached, loading: false });
      }
    }
  },

  addAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadCount: state.unreadCount + 1
    }));
  },

  markAsRead: async (alertId) => {
    try {
      await api.put(`/alerts/${alertId}/read`);
      set((state) => ({
        alerts: state.alerts.map((alert) =>
          alert.id === alertId ? { ...alert, isRead: true } : alert
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }));
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.put('/alerts/read-all');
      set((state) => ({
        alerts: state.alerts.map((alert) => ({ ...alert, isRead: true })),
        unreadCount: 0
      }));
    } catch (error) {
      console.error('Error marking all alerts as read:', error);
    }
  }
}));