// src/services/storage.js
import { openDB } from 'idb';

const DB_NAME = 'iofarm_db';
const DB_VERSION = 1;

class StorageService {
  constructor() {
    this.db = null;
  }

  async init() {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Données capteurs
        if (!db.objectStoreNames.contains('sensor_data')) {
          const sensorStore = db.createObjectStore('sensor_data', {
            keyPath: 'id',
            autoIncrement: true
          });
          sensorStore.createIndex('sensorId', 'sensorId');
          sensorStore.createIndex('timestamp', 'timestamp');
        }

        // Cache fermes
        if (!db.objectStoreNames.contains('farms')) {
          db.createObjectStore('farms', { keyPath: 'id' });
        }

        // Cache alertes
        if (!db.objectStoreNames.contains('alerts')) {
          const alertStore = db.createObjectStore('alerts', { keyPath: 'id' });
          alertStore.createIndex('isRead', 'isRead');
        }

        // Queue commandes offline
        if (!db.objectStoreNames.contains('pending_actions')) {
          db.createObjectStore('pending_actions', {
            keyPath: 'id',
            autoIncrement: true
          });
        }
      }
    });
  }

  async saveSensorData(data) {
    if (!this.db) await this.init();
    return await this.db.add('sensor_data', {
      ...data,
      timestamp: Date.now(),
      synced: false
    });
  }

  async getSensorData(sensorId, hours = 24) {
    if (!this.db) await this.init();
    const startTime = Date.now() - (hours * 60 * 60 * 1000);
    
    const tx = this.db.transaction('sensor_data', 'readonly');
    const index = tx.store.index('sensorId');
    const data = await index.getAll(sensorId);
    
    return data.filter(d => d.timestamp >= startTime);
  }

  async saveFarms(farms) {
    if (!this.db) await this.init();
    const tx = this.db.transaction('farms', 'readwrite');
    for (const farm of farms) {
      await tx.store.put(farm);
    }
  }

  async getFarms() {
    if (!this.db) await this.init();
    return await this.db.getAll('farms');
  }

  async saveAlerts(alerts) {
    if (!this.db) await this.init();
    const tx = this.db.transaction('alerts', 'readwrite');
    for (const alert of alerts) {
      await tx.store.put(alert);
    }
  }

  async getAlerts() {
    if (!this.db) await this.init();
    return await this.db.getAll('alerts');
  }

  async addPendingAction(action) {
    if (!this.db) await this.init();
    return await this.db.add('pending_actions', {
      ...action,
      timestamp: Date.now()
    });
  }

  async getPendingActions() {
    if (!this.db) await this.init();
    return await this.db.getAll('pending_actions');
  }

  async clearPendingAction(id) {
    if (!this.db) await this.init();
    return await this.db.delete('pending_actions', id);
  }

  async clearOldData(days = 30) {
    if (!this.db) await this.init();
    const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
    
    const tx = this.db.transaction('sensor_data', 'readwrite');
    const index = tx.store.index('timestamp');
    
    let cursor = await index.openCursor();
    while (cursor) {
      if (cursor.value.timestamp < cutoff && cursor.value.synced) {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }
  }
}

export default new StorageService();