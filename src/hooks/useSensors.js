// src/hooks/useSensors.js
import { useEffect } from 'react';
import { useSensorStore } from '../store/sensorStore';
import socketService from '../services/socket';

export const useSensors = (farmId) => {
  const { sensors, selectedSensor, loading, error, fetchSensors, updateSensorReading, selectSensor } = useSensorStore();

  useEffect(() => {
    if (farmId) {
      fetchSensors(farmId);
    }
  }, [farmId]);

  useEffect(() => {
    // Écouter mises à jour en temps réel
    const handleSensorUpdate = (data) => {
      updateSensorReading(data.sensorId, data);
    };

    socketService.on('sensor-update', handleSensorUpdate);

    return () => {
      socketService.off('sensor-update', handleSensorUpdate);
    };
  }, []);

  return {
    sensors,
    selectedSensor,
    loading,
    error,
    fetchSensors,
    selectSensor
  };
};