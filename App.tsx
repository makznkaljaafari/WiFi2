
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { Scanner } from './views/Scanner';
import { AttackPanel } from './views/AttackPanel';
import { Handshakes } from './views/Handshakes';
import { Reports } from './views/Reports';
import { Settings } from './views/Settings';
import { Login } from './views/Login';
import { ViewState } from './types';
import { ToastProvider } from './context/ToastContext';
import { usePentestData } from './hooks/usePentestData';

const AppContent = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  
  // Custom hook handles all data simulation and state initialization
  const { networks, logs, handshakes, interfaces, addHandshake, addLog } = usePentestData();

  // Check for existing session
  useEffect(() => {
      const session = sessionStorage.getItem('auth_token');
      if (session) setIsAuthenticated(true);
  }, []);

  const handleLogin = () => {
      sessionStorage.setItem('auth_token', 'secure_token_123');
      setIsAuthenticated(true);
  };

  const handleLogout = () => {
      sessionStorage.removeItem('auth_token');
      setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
      return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView} logs={logs} onLogout={handleLogout}>
      {currentView === ViewState.DASHBOARD && <Dashboard networks={networks} interfaces={interfaces} />}
      {currentView === ViewState.SCANNER && <Scanner networks={networks} />}
      {currentView === ViewState.ATTACKS && (
        <AttackPanel 
          networks={networks} 
          onAttackComplete={addHandshake}
          onSystemLog={addLog}
        />
      )}
      {currentView === ViewState.HANDSHAKES && <Handshakes initialHandshakes={handshakes} />}
      {currentView === ViewState.REPORTS && <Reports />}
      {currentView === ViewState.SETTINGS && <Settings />}
    </Layout>
  );
};

const App = () => {
    return (
        <ToastProvider>
            <AppContent />
        </ToastProvider>
    );
};

export default App;
