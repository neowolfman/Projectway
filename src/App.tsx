/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import OnboardingConsole from './components/OnboardingConsole';
import Dashboard from './components/Dashboard';
import { TenantTier } from './types';

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'onboarding' | 'dashboard'>('landing');
  const [tenantData, setTenantData] = useState<{
    name: string;
    email: string;
    tier: TenantTier;
    company: string;
  }>({
    name: 'Cristian Toledo',
    email: 'cristiant@gmail.com',
    tier: 'vip',
    company: 'Acme Tech Solutions'
  });

  const handleStartOnboarding = (data: {
    name: string;
    email: string;
    tier: TenantTier;
    company: string;
  }) => {
    setTenantData(data);
    setScreen('onboarding');
  };

  const handleOnboardingComplete = () => {
    setScreen('dashboard');
  };

  const handleLogout = () => {
    setScreen('landing');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {screen === 'landing' && (
        <LandingPage onStartOnboarding={handleStartOnboarding} />
      )}
      
      {screen === 'onboarding' && (
        <OnboardingConsole 
          tenantData={tenantData} 
          onComplete={handleOnboardingComplete} 
        />
      )}
      
      {screen === 'dashboard' && (
        <Dashboard 
          tenantData={tenantData} 
          onLogout={handleLogout} 
        />
      )}
    </div>
  );
}
