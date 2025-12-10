import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import SymptomChecker from './pages/SymptomChecker';
import Nutrition from './pages/Nutrition';
import LiveCoach from './pages/LiveCoach';
import Goals from './pages/Goals';
import { HealthData, UserGoals } from './types';

const generateInitialData = (): HealthData => ({
  restingHeartRate: 64,
  lastSleepDuration: 6.5,
  steps: 8432,
  activeMinutes: 45, // Default active minutes
  caloriesBurned: 1850,
  heartRateHistory: Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    value: 60 + Math.random() * 20 + (i > 8 && i < 20 ? 15 : 0), // Higher during day
  })),
  sleepHistory: Array.from({ length: 7 }, (_, i) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return {
      time: days[i],
      value: 6 + Math.random() * 2.5,
    };
  }),
  deviceConnected: null,
  lastSync: undefined,
});

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [healthData, setHealthData] = useState<HealthData>(generateInitialData());
  
  // Default Goals
  const [userGoals, setUserGoals] = useState<UserGoals>({
      steps: 10000,
      sleep: 8,
      activeMinutes: 60
  });

  // Initialize from localStorage or system preference
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('arogyaTheme');
    if (saved) {
      return saved === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('arogyaTheme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('arogyaTheme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleDeviceSync = async (provider: string) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate updating data from device
    setHealthData(prev => ({
      ...prev,
      restingHeartRate: 61,
      steps: 9245,
      activeMinutes: 55, // Updated
      caloriesBurned: 2150,
      lastSleepDuration: 7.2,
      deviceConnected: provider,
      lastSync: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard data={healthData} isDarkMode={isDarkMode} onSync={handleDeviceSync} />;
      case 'goals':
        return <Goals data={healthData} goals={userGoals} setGoals={setUserGoals} />;
      case 'symptoms':
        return <SymptomChecker data={healthData} />;
      case 'nutrition':
        return <Nutrition />;
      case 'live':
        return <LiveCoach />;
      default:
        return <Dashboard data={healthData} isDarkMode={isDarkMode} onSync={handleDeviceSync} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      isDarkMode={isDarkMode} 
      toggleDarkMode={toggleDarkMode}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;