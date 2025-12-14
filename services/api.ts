
import { SystemConfig } from '../types';

const getBaseUrl = () => {
  return localStorage.getItem('api_url') || 'http://localhost:5000/api';
};

class ApiService {
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${getBaseUrl()}${endpoint}`;
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      // Suppress console error to allow graceful fallback to Demo Mode
      // The calling function handles the error logic
      throw error;
    }
  }

  // System Health Check
  async checkHealth() {
    return this.request('/health');
  }

  // Network Scanning
  async getNetworks() {
    return this.request('/networks');
  }

  async getInterfaces() {
    return this.request('/interfaces');
  }

  // Attack Management
  async startAttack(type: string, targetBssid: string, targetClient?: string, config?: any) {
    return this.request('/attack/start', {
      method: 'POST',
      body: JSON.stringify({ type, targetBssid, targetClient, config }),
    });
  }

  async stopAttack(attackId: string) {
    return this.request(`/attack/stop/${attackId}`, {
      method: 'POST',
    });
  }

  async getActiveAttacks() {
    return this.request('/attacks/active');
  }

  // Data
  async getHandshakes() {
    return this.request('/handshakes');
  }

  async getLogs() {
    return this.request('/logs');
  }

  // Configuration
  async updateConfig(config: SystemConfig) {
    return this.request('/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  }
}

export const api = new ApiService();
