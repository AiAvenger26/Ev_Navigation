import React, { useState, useEffect } from 'react';
import { Battery, BatteryMedium, BatteryLow, BatteryWarning, TrendingDown, Activity, AlertTriangle, ShieldCheck, Mountain } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

// Smart Notification System (Toast)
const ToastAlerts = ({ alerts }) => {
  return (
    <div className="toast-container">
      {alerts.map((alert, index) => (
        <div key={index} className={`toast ${alert.type} fade-in-up`}>
          {alert.type === 'danger' && <AlertTriangle size={24} color="var(--danger)" />}
          {alert.type === 'warning' && <BatteryLow size={24} color="var(--warning)" />}
          {alert.type === 'info' && <Activity size={24} color="var(--accent)" />}
          <div>
            <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{alert.title}</h4>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const BatteryMonitor = () => {
  const { vehicle, setVehicle, setEcoScore } = useAppContext();
  const [alerts, setAlerts] = useState([]);
  const [lastAlertThreshold, setLastAlertThreshold] = useState(
    Math.floor((vehicle?.currentCharge || 0) / 10) * 10
  );

  // Terrain-Aware Range Simulation State
  const [terrainState, setTerrainState] = useState({ type: 'flat', modifier: 0 });

  // Add random traffic alerts for real-time feel
  useEffect(() => {
    const trafficTimer = setTimeout(() => {
      addAlert('info', 'Traffic Update', 'Heavy traffic ahead. Range efficiency may drop by 5%.');
      setEcoScore(prev => Math.max(0, prev - 2));
    }, 15000);

    return () => clearTimeout(trafficTimer);
  }, []);

  // Simulate Battery Drop (1% every 4s for real-time feel)
  useEffect(() => {
    if (!vehicle) return;

    const interval = setInterval(() => {
      setVehicle((prev) => {
        if (prev.currentCharge <= 0) return prev;
        const newCharge = Math.max(0, prev.currentCharge - 1);
        return { ...prev, currentCharge: newCharge };
      });
    }, 4000); 

    // Simulate Terrain Changes
    const terrainInterval = setInterval(() => {
      const rand = Math.random();
      if (rand < 0.3) {
        setTerrainState({ type: 'downhill', modifier: Math.random() * 0.10 + 0.05 }); // +5% to +15%
      } else if (rand < 0.6) {
        setTerrainState({ type: 'uphill', modifier: -(Math.random() * 0.10 + 0.05) }); // -5% to -15%
      } else {
        setTerrainState({ type: 'flat', modifier: 0 });
      }
    }, 8000); // Change terrain every 8s

    return () => {
      clearInterval(interval);
      clearInterval(terrainInterval);
    };
  }, [vehicle?.currentCharge]);

  // Smart Context-Aware Thresholds
  useEffect(() => {
    if (!vehicle) return;

    const currentDropValue = vehicle.currentCharge;
    const currentThreshold = Math.floor(currentDropValue / 10) * 10;

    if (currentThreshold < lastAlertThreshold && currentDropValue <= lastAlertThreshold) {
      const nearestDist = (Math.random() * 3 + 1).toFixed(1);
      addAlert(
        currentDropValue <= 20 ? 'danger' : 'warning',
        `Battery Drop Alert: ${currentDropValue}%`,
        `Battery dropped to ${currentDropValue}%. Nearest available charger is ${nearestDist} km away.`
      );
      setLastAlertThreshold(currentThreshold);
    }
  }, [vehicle?.currentCharge, lastAlertThreshold]);

  const addAlert = (type, title, message) => {
    const id = Date.now();
    setAlerts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setAlerts(prev => prev.filter(alert => alert.id !== id));
    }, 6000);
  };

  if (!vehicle) return null;

  const getBatteryColor = (charge) => {
    if (charge > 50) return 'var(--primary)';
    if (charge > 20) return 'var(--warning)';
    return 'var(--danger)';
  };

  const baseRange = vehicle.maxRange * (vehicle.currentCharge / 100);
  const adjustedRange = baseRange * (1 + terrainState.modifier);
  const rangeDiff = Math.abs(adjustedRange - baseRange);

  return (
    <>
      <ToastAlerts alerts={alerts} />
      
      <div className={`glass-panel p-5 flex flex-col gap-4 ${vehicle.currentCharge <= 20 ? 'battery-low-alert border-danger' : ''}`}>
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <Activity size={18} className="text-primary" /> Battery Status
            </h3>
            <p className="text-[11px] text-text-muted uppercase tracking-wider">{vehicle.brand} {vehicle.type}</p>
          </div>
          <div className="flex items-center gap-2 bg-dark bg-opacity-50 px-3 py-1.5 rounded-lg border border-glass">
            <span className="text-2xl font-bold font-heading" style={{ color: getBatteryColor(vehicle.currentCharge) }}>
              {vehicle.currentCharge}%
            </span>
            {vehicle.currentCharge > 50 ? <Battery size={20} color={getBatteryColor(vehicle.currentCharge)} className="opacity-80" /> : 
             vehicle.currentCharge > 20 ? <BatteryMedium size={20} color={getBatteryColor(vehicle.currentCharge)} className="opacity-80" /> : 
             <BatteryWarning size={20} color={getBatteryColor(vehicle.currentCharge)} className="opacity-80" />}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-dark bg-opacity-60 rounded-full overflow-hidden shadow-inner">
          <div 
            className="h-full rounded-full transition-all duration-500 ease-out relative"
            style={{ 
              width: `${vehicle.currentCharge}%`, 
              backgroundColor: getBatteryColor(vehicle.currentCharge),
              boxShadow: `0 0 10px ${getBatteryColor(vehicle.currentCharge)}`
            }} 
          >
            <div className="absolute top-0 right-0 bottom-0 w-8 bg-white opacity-20 blur-sm mix-blend-overlay"></div>
          </div>
        </div>

        {/* Range Insights */}
        <div className="flex justify-between items-end bg-dark bg-opacity-30 rounded-lg p-3 border border-glass border-opacity-40">
          <div className="flex flex-col">
            <span className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Adjusted Range</span>
            <div className="flex items-baseline gap-1 relative">
              <span className="text-3xl font-bold text-white font-heading">{adjustedRange.toFixed(0)}</span>
              <span className="text-sm text-text-muted">km</span>
            </div>
          </div>

          <div className="flex flex-col items-end text-right">
             <div className="flex items-center gap-1 opacity-60 mb-1">
               <span className="text-[10px] text-text-muted uppercase tracking-wider">Base</span>
               <span className="text-xs font-semibold">{baseRange.toFixed(0)} km</span>
             </div>
             {terrainState.type !== 'flat' ? (
                <div className={`text-[11px] font-semibold flex items-center gap-1 ${terrainState.type === 'downhill' ? 'text-primary' : 'text-danger'}`}>
                  {terrainState.type === 'downhill' ? <Mountain size={12} /> : <Mountain size={12} className="rotate-180" />}
                  {terrainState.type === 'downhill' ? `+${rangeDiff.toFixed(0)} km Regen` : `-${rangeDiff.toFixed(0)} km Draw`}
                </div>
              ) : (
                <div className="text-[11px] text-text-muted">Flat Terrain</div>
              )}
          </div>
        </div>

        {/* Health footer */}
        <div className="flex justify-between items-center text-[11px] pt-1">
          <div className="flex items-center gap-1.5 opacity-80">
            <ShieldCheck size={14} className="text-primary" />
            <span>98% Health</span>
          </div>
          <div className="flex items-center gap-1.5 opacity-80">
            <TrendingDown size={14} className="text-accent" />
            <span>Optimum Efficiency</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default BatteryMonitor;
