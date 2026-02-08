// src/components/sensors/SensorCard.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Droplets, Thermometer, Activity, Battery, WifiOff, Wifi } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

const SensorCard = ({ sensor }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const getSensorIcon = (type) => {
    const icons = {
      MOISTURE: Droplets,
      TEMPERATURE: Thermometer,
      NPK: Activity
    };
    return icons[type] || Activity;
  };

  const getSensorColor = (type) => {
    const colors = {
      MOISTURE: 'from-blue-500 to-blue-600',
      TEMPERATURE: 'from-orange-500 to-orange-600',
      NPK: 'from-green-500 to-green-600'
    };
    return colors[type] || 'from-gray-500 to-gray-600';
  };

  const getValue = () => {
    const lastReading = sensor.readings?.[0];
    if (!lastReading) return null;

    if (sensor.type === 'MOISTURE') {
      return `${Math.round(lastReading.value.value)}%`;
    } else if (sensor.type === 'TEMPERATURE') {
      return `${Math.round(lastReading.value.value)}°C`;
    } else if (sensor.type === 'NPK') {
      return (
        <div className="flex space-x-2 text-sm">
          <span>N: {lastReading.value.n}</span>
          <span>P: {lastReading.value.p}</span>
          <span>K: {lastReading.value.k}</span>
        </div>
      );
    }
    return null;
  };

  const isOnline = sensor.lastSeen && 
    (Date.now() - new Date(sensor.lastSeen).getTime()) < 2 * 60 * 60 * 1000; // 2 hours

  const Icon = getSensorIcon(sensor.type);

  return (
    <div
      onClick={() => navigate(`/sensors/${sensor.id}`)}
      className="card hover:shadow-xl transition-all cursor-pointer overflow-hidden"
    >
      {/* Header with gradient */}
      <div className={`bg-gradient-to-r ${getSensorColor(sensor.type)} -mx-6 -mt-6 px-6 py-4 mb-4`}>
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{sensor.name}</h3>
              <p className="text-sm opacity-90">{sensor.deviceId}</p>
            </div>
          </div>
          
          {isOnline ? (
            <Wifi className="w-5 h-5" />
          ) : (
            <WifiOff className="w-5 h-5 opacity-60" />
          )}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Valeur principale */}
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {getValue() || <span className="text-gray-400">--</span>}
          </div>
          <div className="text-sm text-gray-500 uppercase tracking-wide">
            {t(`sensor.${sensor.type.toLowerCase()}`)}
          </div>
        </div>

        {/* Batterie */}
        <div className="flex items-center justify-between">
          <Battery className="w-4 h-4 text-gray-400" />
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">
              {sensor.battery ? `${Math.round(sensor.battery)}%` : '--'}
            </div>
            <div className="text-xs text-gray-500">
              {sensor.battery ? 'Batterie' : t('offline')}
            </div>
          </div>
        </div>

        {/* Dernière mise à jour */}
        {sensor.lastSeen && (
          <div className="text-xs text-gray-500 text-right">
            {formatDistanceToNow(new Date(sensor.lastSeen), {
              addSuffix: true,
              locale: i18n.language === 'fr' ? fr : enUS
            })}
          </div>
        )}

        {/* Statut */}
        <div className={`flex items-center space-x-2 p-2 rounded-lg ${
          isOnline 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            isOnline ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          <span className={`text-sm ${
            isOnline ? 'text-green-800' : 'text-red-800'
          }`}>
            {isOnline ? t('online') : t('offline')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SensorCard;
