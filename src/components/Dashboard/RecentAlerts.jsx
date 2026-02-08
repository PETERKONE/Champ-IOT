// src/components/dashboard/RecentAlerts.jsx
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, CheckCircle } from 'lucide-react';
import { useAlertStore } from '../../store/alertStore';
import { formatDistanceToNow } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

const RecentAlerts = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { alerts, fetchAlerts, markAsRead } = useAlertStore();

  useEffect(() => {
    fetchAlerts();
  }, []);

  const getAlertIcon = (severity) => {
    const icons = {
      CRITICAL: AlertTriangle,
      WARNING: Bell,
      INFO: CheckCircle
    };
    return icons[severity] || Bell;
  };

  const getAlertColor = (severity) => {
    const colors = {
      CRITICAL: 'text-red-600 bg-red-100',
      WARNING: 'text-yellow-600 bg-yellow-100',
      INFO: 'text-blue-600 bg-blue-100'
    };
    return colors[severity] || 'text-gray-600 bg-gray-100';
  };

  const recentAlerts = alerts.slice(0, 5);

  if (alerts.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {t('alerts.title')}
        </h3>
        <div className="text-center py-6">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('alerts.noAlerts')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('alerts.title')}
        </h3>
        <button
          onClick={() => navigate('/alerts')}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          {t('common.viewAll')} →
        </button>
      </div>

      <div className="space-y-3">
        {recentAlerts.map((alert) => {
          const Icon = getAlertIcon(alert.severity);
          const message = i18n.language === 'bm' && alert.messageBambara
            ? alert.messageBambara
            : alert.message;

          return (
            <div
              key={alert.id}
              onClick={() => {
                markAsRead(alert.id);
                navigate('/alerts');
              }}
              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                alert.isRead ? 'bg-gray-50 hover:bg-gray-100' : 'bg-primary-50 hover:bg-primary-100'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getAlertColor(alert.severity)}`}>
                  <Icon className="w-4 h-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${alert.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                    {alert.title}
                  </p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {message}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDistanceToNow(new Date(alert.createdAt), {
                      addSuffix: true,
                      locale: i18n.language === 'fr' ? fr : enUS
                    })}
                  </p>
                </div>
                
                {!alert.isRead && (
                  <div className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0 mt-1" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentAlerts;