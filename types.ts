
export interface WifiClient {
  mac: string;
  vendor: string;
  signal: number; // dBm
  packets: number;
  isRandomized?: boolean;
}

export interface WifiNetwork {
  bssid: string;
  ssid: string;
  channel: number;
  signal: number; // dBm
  quality: number; // 0-100
  signalLevel: 'ممتاز' | 'جيد' | 'متوسط' | 'ضعيف' | 'سيء'; // Derived from backend logic
  radioType: '802.11n' | '802.11ac' | '802.11ax' | '802.11g';
  encryption: 'OPEN' | 'WEP' | 'WPA' | 'WPA2' | 'WPA3';
  clients: WifiClient[]; // Changed from number to array of objects
  manufacturer?: string;
  lastSeen: string;
}

export interface InterfaceStatus {
  name: string;
  mac: string;
  mode: 'MANAGED' | 'MONITOR';
  channel: number;
  txPower: number;
}

export interface AttackStatus {
  id: string;
  type: 'DEAUTH' | 'EVIL_TWIN' | 'WPS_PIN' | 'HANDSHAKE' | 'CRACKING' | 'WEP_CRACK' | 'KRACK' | 'WPA3_SAE';
  targetBssid: string;
  targetClient?: string; // New: Specific client target
  config?: any; // New: Attack configuration parameters
  status: 'RUNNING' | 'STOPPED' | 'COMPLETED' | 'FAILED';
  progress: number;
  logs: string[];
  ivCount?: number; // Specific for WEP attacks
}

export interface Handshake {
  id: string;
  bssid: string;
  ssid: string;
  station: string;
  encryption: string;
  capturedAt: string;
  status: 'CAPTURED' | 'QUEUED' | 'CRACKING' | 'CRACKED' | 'FAILED';
  password?: string;
  fileSize: string;
}

export interface SystemConfig {
  apiUrl: string; // New: Backend URL
  interface: string;
  randomizeMac: boolean;
  aggressiveScan: boolean;
  wordlistPath: string;
  logLevel: 'DEBUG' | 'INFO' | 'WARNING';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  module: string;
  message: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  SCANNER = 'SCANNER',
  ATTACKS = 'ATTACKS',
  HANDSHAKES = 'HANDSHAKES',
  REPORTS = 'REPORTS',
  SETTINGS = 'SETTINGS'
}
