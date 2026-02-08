// src/store/sensorStore.js
import { create } from 'zustand';
import api from '../services/api';
import storageService from '../services/storages';

export const useSensorStore = create((set, get) => ({
  sensors: [],
  selectedSensor: null,
  loading: false,
  error: null,

  fetchSensors: async (farmId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/sensors/farm/${farmId}`);
      set({ sensors: response.data, loading: false });
      
      // Sauvegarder en cache
      await storageService.saveSensorData(response.data);
      
      return response.data;
    } catch (error) {
      // Charger depuis le cache si offline
      if (!navigator.onLine) {
        const cached = await storageService.getSensorData();
        set({ sensors: cached, loading: false });
      } else {
        set({ error: error.message, loading: false });
      }
    }
  },

  updateSensorReading: (sensorId, reading) => {
    set((state) => ({
      sensors: state.sensors.map((sensor) =>
        sensor.id === sensorId
          ? { ...sensor, lastReading: reading, lastUpdate: Date.now() }
          : sensor
      )
    }));
  },

  selectSensor: (sensor) => set({ selectedSensor: sensor }),

  getSensorById: (sensorId) => {
    return get().sensors.find(s => s.id === sensorId);
  }
}));