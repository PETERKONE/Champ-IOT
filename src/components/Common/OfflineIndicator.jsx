// src/components/common/OfflineIndicator.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { WifiOff } from 'lucide-react';
import { useOffline } from '../../hooks/useOffline';

const OfflineIndicator = () => {
  const { t } = useTranslation();
  const { isOnline, pendingActions } = useOffline();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-yellow-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center space-x-3 z-50">
      <WifiOff className="w-5 h-5" />
      <div>
        <p className="font-medium">{t('common.offline')}</p>
        {pendingActions.length > 0 && (
          <p className="text-sm opacity-90">
            {pendingActions.length} {t('common.pendingActions')}
          </p>
        )}
      </div>
    </div>
  );
};

export default OfflineIndicator;