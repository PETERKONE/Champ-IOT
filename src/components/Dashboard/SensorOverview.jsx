// src/components/dashboard/SensorOverview.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Droplets, Thermometer, Activity, Battery, MapPin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

const SensorOverview = ({ farm, sensors }) => {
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
      MOISTURE: 'text-blue-600 bg-blue-100',
      TEMPERATURE: 'text-orange-600 bg-orange-100',
      NPK: 'text-green-600 bg-green-100'
    };
    return colors[type] || 'text-gray-600 bg-gray-100';
  };

  const getMoistureStatus = (value) => {
    if (value < 30) return { label: t('dashboard.low'), color: 'text-red-600 bg-red-100' };
    if (value > 70) return { label: t('dashboard.high'), color: 'text-yellow-600 bg-yellow-100' };
    return { label: t('common.optimal'), color: 'text-green-600 bg-green-100' };
  };

  if (!sensors || sensors.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t('sensors.title')}
        </h3>
        <div className="text-center py-8">
          <Activity className="w-16 h-16 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">{t('sensors.noSensors')}</p>
          <button
            onClick={() => navigate(`/farms/${farm?.id}/sensors/new`)}
            className="mt-4 btn-primary"
          >
            {t('sensors.add')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('sensors.overview')}
        </h3>
        <button
          onClick={() => navigate('/sensors')}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          {t('common.viewAll')} →
        </button>
      </div>

      <div className="space-y-4">
        {sensors.slice(0, 5).map((sensor) => {
          const Icon = getSensorIcon(sensor.type);
          const lastReading = sensor.readings?.[0];
          const value = lastReading?.value?.value || 0;
          
          return (
            <div
              key={sensor.id}
              onClick={() => navigate(`/sensors/${sensor.id}`)}
              className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getSensorColor(sensor.type)}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-gray-900">{sensor.name}</h4>
                      {sensor.type === 'MOISTURE' && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMoistureStatus(value).color}`}>
                          {getMoistureStatus(value).label}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {sensor.parcel?.name || t('farm.mainField')}
                      </span>
                      
                      {sensor.lastSeen && (
                        <span className="text-xs">
                          {formatDistanceToNow(new Date(sensor.lastSeen), {
                            addSuffix: true,
                            locale: i18n.language === 'fr' ? fr : enUS
                          })}
                        </span>
                      )}
                    </div>
                    
                    {/* Sensor Reading */}
                    <div className="mt-2 flex items-center justify-between">
                      <div>
                        {sensor.type === 'MOISTURE' && (
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {Math.round(value)}%
                            </span>
                            <span className="text-sm text-gray-500">
                              {t('sensors.moisture')}
                            </span>
                          </div>
                        )}
                        
                        {sensor.type === 'TEMPERATURE' && (
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {Math.round(value)}°C
                            </span>
                            <span className="text-sm text-gray-500">
                              {t('sensors.temperature')}
                            </span>
                          </div>
                        )}
                        
                        {sensor.type === 'NPK' && lastReading?.value && (
                          <div className="flex space-x-3 text-sm">
                            <div>
                              <span className="font-medium">N:</span> {lastReading.value.n}
                            </div>
                            <div>
                              <span className="font-medium">P:</span> {lastReading.value.p}
                            </div>
                            <div>
                              <span className="font-medium">K:</span> {lastReading.value.k}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Battery */}
                      {sensor.batteryLevel && (
                        <div className={`flex items-center space-x-1 text-sm ${
                          sensor.batteryLevel < 20 ? 'text-red-600' : 'text-gray-600'
                        }`}>
                          <Battery className="w-4 h-4" />
                          <span>{sensor.batteryLevel}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SensorOverview;