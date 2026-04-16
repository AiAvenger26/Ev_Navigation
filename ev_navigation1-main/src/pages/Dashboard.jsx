import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import BatteryMonitor from '../components/BatteryMonitor';
import NavigationMap from '../components/NavigationMap';
import BestChargingOption from '../components/BestChargingOption';
import TripPlanner from '../components/TripPlanner';
import { LogOut, Zap, AlertTriangle, Leaf, Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, vehicle, setUser, setVehicle, ecoScore, setActiveRoute, userLocation } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    setVehicle(null);
    navigate('/login');
  };

  const isEmergency = vehicle?.currentCharge <= 20;

  return (
    <div className="h-full flex flex-col bg-bg-dark">
      {/* Emergency Mode Overlay */}
      {isEmergency && (
        <div className="emergency-overlay">
          <div className="emergency-card">
            <div className="w-20 h-20 bg-danger bg-opacity-20 rounded-full flex-center mx-auto mb-6">
              <AlertTriangle size={40} color="var(--danger)" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">CRITICAL BATTERY</h2>
            <p className="text-danger font-semibold mb-6">Device power critically low ({vehicle.currentCharge}%).</p>
            
            <div className="bg-dark bg-opacity-50 p-4 rounded-xl mb-8 border border-glass text-left">
              <p className="text-sm text-text-muted mb-2">Nearest Charger: <strong className="text-white">City Grid Charge D</strong> (1.8 km)</p>
              <p className="text-sm text-text-muted">Estimated Range left: <strong className="text-white">{((vehicle.maxRange * vehicle.currentCharge) / 100).toFixed(1)} km</strong></p>
              <div className="mt-4 pt-4 border-t border-glass flex items-center justify-between">
                <span className="font-semibold">Can you reach?</span>
                <span className="text-primary font-bold bg-primary bg-opacity-20 px-3 py-1 rounded">YES</span>
              </div>
            </div>

            <button 
              className="btn btn-danger btn-full text-lg shadow-[0_0_20px_rgba(239,68,68,0.5)]" 
              onClick={() => {
                // Dimiss emergency temporarily by buffing it back to 21 for demo purposes
                setVehicle(v => ({ ...v, currentCharge: 21 }));
                if(setActiveRoute && userLocation) {
                  setActiveRoute({
                    id: 4, name: 'City Grid Charge D', lat: userLocation.lat - 0.01, lng: userLocation.lng - 0.02, power: '22kW', distance: '1.8 km', cost: 'Free', rating: 3.9
                  });
                }
              }}
            >
              <Navigation size={20} className="mr-2" /> Route to Nearest Charger
            </button>
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      <header className="glass-nav px-6 py-2 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <Zap size={28} color="var(--primary)" />
          <h2 className="text-2xl m-0 font-heading tracking-tight"><span className="text-gradient font-bold">VoltNav System</span></h2>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end text-right">
            <span className="text-sm font-semibold text-white">{user?.name}</span>
            <span className="text-xs text-text-muted" style={{ marginTop: '2px' }}>{vehicle?.brand}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline text-sm py-2 px-4 shadow-none">
            <LogOut size={16} /> <span>Power Off</span>
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="dashboard-layout flex-1 overflow-hidden">
        {/* Left Side: Stats, Insights & Planning (No Scroll) */}
        <div className="sidebar-scroll flex flex-col gap-5">
          {/* Priority 1: Critical System Context */}
          <BatteryMonitor />
          
          {/* Priority 2: Actionable Navigation Directives */}
          <BestChargingOption />

          {/* Priority 3: Passive Metrics / Gamification */}
          <div className="glass-panel p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary bg-opacity-20 flex-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Leaf size={18} className="text-primary" />
              </div>
              <div>
                <h4 className="font-semibold m-0 text-sm tracking-wide">Eco Score</h4>
                <p className="text-[11px] text-text-muted m-0 uppercase tracking-wider mt-0.5">Top 15% efficiency</p>
              </div>
            </div>
            <div className="text-3xl font-bold text-primary font-heading tracking-tight">
              {ecoScore}
            </div>
          </div>
        </div>

        {/* Right Side: Split Navigation Layout */}
        <div className="flex flex-col h-full w-full bg-dark border-l border-glass overflow-hidden relative">
          
          {/* Live indicator moved to corner of the map */}
          <div className="absolute top-4 right-4 z-[50] glass-panel px-4 py-2 flex items-center gap-3 shadow-lg rounded-full">
            <h3 className="text-[12px] font-bold m-0 tracking-wide text-white uppercase">Live EV Radar</h3>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full w-full bg-primary"></span>
            </span>
          </div>

          {/* Section A: Stable Trip Planner Frame */}
          <div className="w-full shrink-0 max-h-[380px] overflow-y-auto border-b border-glass p-6 bg-opacity-40 bg-dark z-20">
             <div className="max-w-[700px]">
               <TripPlanner />
             </div>
          </div>

          {/* Section B: Responsive Navigation Map Container */}
          <div className="flex-1 min-h-[300px] w-full relative z-10">
            <NavigationMap />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
