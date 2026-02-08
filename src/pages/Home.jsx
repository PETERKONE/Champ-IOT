// src/pages/Home.jsx
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Droplets, ThermometerSun, Sprout, AlertTriangle, TrendingUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import StatsCard from '../components/dashboard/StatsCard';
import QuickActions from '../components/dashboard/QuickActions';
import RecentAlerts from '../components/dashboard/RecentAlerts';
import SensorOverview from '../components/dashboard/SensorOverview';
import Loading from '../components/Common/Loading';
import fontImage from '../assets/image4.jpg';

const Home = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFarms();
  }, []);

  useEffect(() => {
    if (selectedFarm) {
      loadDashboardData(selectedFarm.id);
    }
  }, [selectedFarm]);

  const loadFarms = async () => {
    try {
      const response = await api.get('/farms');
      const farmsData = response.data;
      setFarms(farmsData);
      
      if (farmsData.length > 0) {
        setSelectedFarm(farmsData[0]);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading farms:', error);
      setLoading(false);
    }
  };

  const loadDashboardData = async (farmId) => {
    try {
      setLoading(true);
      const response = await api.get(`/farms/${farmId}/dashboard`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading fullscreen />;
  }

  if (farms.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <Sprout className="w-20 h-20 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {t('dashboard.noFarms')}
          </h2>
          <p className="text-gray-600 mb-6">
            {t('dashboard.noFarmsDescription')}
          </p>
          <button
            onClick={() => navigate('/farms/new')}
            className="btn-primary"
          >
            {t('farm.addFarm')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('dashboard.welcome')}, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">{t('dashboard.overview')}</p>
        </div>

        {/* Farm Selector */}
        {farms.length > 1 && (
          <select
            value={selectedFarm?.id || ''}
            onChange={(e) => {
              const farm = farms.find(f => f.id === e.target.value);
              setSelectedFarm(farm);
            }}
            className="mt-4 md:mt-0 input"
          >
            {farms.map(farm => (
              <option key={farm.id} value={farm.id}>
                {farm.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Stats Cards */}
      {dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title={t('sensors.title')}
            value={dashboardData.stats.activeSensors}
            subtitle={`${dashboardData.stats.offlineSensors} ${t('sensors.offline')}`}
            icon={Sprout}
            color="green"
            trend={dashboardData.stats.offlineSensors === 0 ? 'up' : 'down'}
          />
          
          <StatsCard
            title={t('sensors.moisture')}
            value={`${dashboardData.stats.avgMoisture}%`}
            subtitle={t('dashboard.average')}
            icon={Droplets}
            color="blue"
          />
          
          <StatsCard
            title={t('alerts.title')}
            value={dashboardData.stats.activeAlerts}
            subtitle={t('alerts.unread')}
            icon={AlertTriangle}
            color="yellow"
            onClick={() => navigate('/alerts')}
          />
          
          <StatsCard
            title={t('irrigation.title')}
            value={dashboardData.stats.todayIrrigations}
            subtitle={t('dashboard.today')}
            icon={ThermometerSun}
            color="purple"
            onClick={() => navigate('/irrigation')}
          />
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sensors Overview */}
        <div className="lg:col-span-2">
          <SensorOverview 
            farm={selectedFarm}
            sensors={dashboardData?.farm.sensors || []}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions farmId={selectedFarm?.id} />
          
          {/* Recent Alerts */}
          <RecentAlerts />
        </div>
      </div>
    </div>
  );
};

export default Home;