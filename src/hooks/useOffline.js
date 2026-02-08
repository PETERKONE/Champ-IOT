// src/hooks/useOffline.js
import { useState, useEffect } from 'react';
import storageService from '../services/storage';
import api from '../services/api';

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingActions, setPendingActions] = useState([]);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      await syncPendingActions();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Charger actions en attente
    loadPendingActions();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadPendingActions = async () => {
    const actions = await storageService.getPendingActions();
    setPendingActions(actions);
  };

  const syncPendingActions = async () => {
    const actions = await storageService.getPendingActions();
    
    for (const action of actions) {
      try {
        // Rejouer l'action
        await api[action.method](action.url, action.data);
        await storageService.clearPendingAction(action.id);
      } catch (error) {
        console.error('Failed to sync action:', error);
      }
    }

    setPendingActions([]);
  };

  const queueAction = async (method, url, data) => {
    if (isOnline) {
      return await api[method](url, data);
    } else {
      await storageService.addPendingAction({ method, url, data });
      await loadPendingActions();
      throw new Error('Action queued for later sync');
    }
  };

  return {
    isOnline,
    pendingActions,
    queueAction
  };
};