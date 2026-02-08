// src/pages/Sensors.jsx
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useSensors } from '../hooks/useSensors';
import { useAuthStore } from '../store/authStore';
import SensorCard from '../components/sensors/SensorCard';
import Loading from '../components/Common/Loading';
import api from '../services/api';

const Sensors = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const { sensors, loading } = useSensors(selectedFarmId);

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    try {
      const response = await api.get('/farms');
      const farmsData = response.data;
      setFarms(farmsData);
      if (farmsData.length > 0) {
        setSelectedFarmId(farmsData[0].id);
      }
    } catch (error) {
      console.error('Error loading farms:', error);
    }
  };

  const filteredSensors = sensors.filter(sensor =>
    sensor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sensor.deviceId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <Loading fullscreen />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('sensors.title')}
          </h1>
          <p className="text-gray-600 mt-1">
            {t('sensors.manageSensors')}
          </p>
        </div>
        
        <button
          onClick={() => navigate('/sensors/new')}
          className="mt-4 md:mt-0 btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>{t('sensors.add')}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Farm Selector */}
        {farms.length > 1 && (
          <select
            value={selectedFarmId || ''}
            onChange={(e) => setSelectedFarmId(e.target.value)}
            className="input flex-1 md:max-w-xs"
          >
            {farms.map(farm => (
              <option key={farm.id} value={farm.id}>
                {farm.name}
              </option>
            ))}
          </select>
        )}

        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={t('common.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
      </div>

      {/* Sensors Grid */}
      {filteredSensors.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">{t('sensors.noSensors')}</p>
          <button
            onClick={() => navigate('/sensors/new')}
            className="mt-4 btn-primary"
          >
            {t('sensors.add')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSensors.map(sensor => (
            <SensorCard key={sensor.id} sensor={sensor} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Sensors;