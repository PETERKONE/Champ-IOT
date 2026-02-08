// src/components/dashboard/QuickActions.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Droplets, Plus, Settings, BarChart3 } from 'lucide-react';

const QuickActions = ({ farmId }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const actions = [
    {
      icon: Droplets,
      label: t('irrigation.start'),
      color: 'bg-blue-500 hover:bg-blue-600',
      onClick: () => navigate('/irrigation')
    },
    {
      icon: Plus,
      label: t('sensors.add'),
      color: 'bg-green-500 hover:bg-green-600',
      onClick: () => navigate(`/farms/${farmId}/sensors/new`)
    },
    {
      icon: BarChart3,
      label: t('dashboard.viewReports'),
      color: 'bg-purple-500 hover:bg-purple-600',
      onClick: () => navigate('/reports')
    },
    {
      icon: Settings,
      label: t('farm.settings'),
      color: 'bg-gray-500 hover:bg-gray-600',
      onClick: () => navigate(`/farms/${farmId}/settings`)
    }
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {t('dashboard.quickActions')}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`${action.color} text-white p-4 rounded-lg transition-colors flex flex-col items-center justify-center space-y-2`}
          >
            <action.icon className="w-6 h-6" />
            <span className="text-sm font-medium text-center">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;