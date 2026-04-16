import React, { useState } from 'react';
import { MapPin, Route, ArrowRight, BatteryCharging } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const TripPlanner = () => {
  const { vehicle, setTripPlan } = useAppContext();
  const [destination, setDestination] = useState('');
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);

  const handlePlanTrip = (e) => {
    e.preventDefault();
    if (!destination) return;
    
    setCalculating(true);
    // Simulate API call for trip planning calculation
    setTimeout(() => {
      setCalculating(false);
      
      const distance = Math.floor(Math.random() * 200 + 100); // 100-300 km
      const estimatedRange = vehicle.maxRange * (vehicle.currentCharge / 100);
      
      const stops = distance > estimatedRange ? 1 : 0;
      
      // Simulated Routes
      const route1 = {
         id: 1,
         type: 'Shorter & Uphill',
         distance: distance,
         energyCost: distance * 1.15, // consumes 15% more
      };
      
      const route2 = {
         id: 2,
         type: 'Longer & Downhill',
         distance: distance + 20, // 20km longer
         energyCost: (distance + 20) * 0.9, // consumes 10% less due to regen
      };

      const recommendedRoute = route1.energyCost < route2.energyCost ? route1 : route2;
      
      setResult({
        destination,
        distance,
        stops,
        suggestion: stops > 0 ? 'SuperCharger Plaza C (at 120km mark)' : 'Charge is sufficient for this trip.',
        routes: [route1, route2],
        recommendedRouteId: recommendedRoute.id
      });
      
      setTripPlan({ destination, distance, stops });
    }, 1500);
  };

  return (
    <div className="trip-planner-card flex flex-col transition-all duration-300 relative w-full">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2 mb-4 shrink-0">
          <div className="bg-accent bg-opacity-20 p-2 rounded-lg text-accent">
            <Route size={18} />
          </div>
          <h3 className="font-semibold text-[15px]">AI Trip Planner</h3>
        </div>
      </div>

      <form onSubmit={handlePlanTrip} className="mb-2 shrink-0">
        <label className="block text-xs uppercase tracking-wider font-semibold text-text-muted mb-2">Where to?</label>
        <div className="search-unified-group">
          <div className="search-input-wrapper">
            <MapPin size={16} className="search-icon" />
            <input 
              type="text" 
              className="search-unified-input" 
              placeholder="Search destination..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            className="search-unified-btn" 
            disabled={calculating}
          >
            {calculating ? '...' : <ArrowRight size={18} />}
          </button>
        </div>
      </form>

      {/* Dynamic Content Area - Reserved Space to prevent layout shifts */}
      <div className="flex-1 flex flex-col mt-3 pt-3 border-t border-glass relative">
        
        {/* Empty State Layout */}
        {!result && !calculating && (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60 p-4">
            <Route size={32} className="mb-3 text-text-muted" />
            <h4 className="text-sm font-semibold text-white mb-1">Awaiting Destination</h4>
            <p className="text-xs text-text-muted">Enter a destination to calculate optimal routes, terrain advantage, and required charging stops.</p>
          </div>
        )}

        {/* Loading State Layout */}
        {calculating && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
            <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin mb-3"></div>
            <p className="text-xs text-accent font-semibold tracking-wide animate-pulse uppercase">Analyzing Terrain...</p>
          </div>
        )}

        {/* Data State Layout */}
        {result && !calculating && (
          <div className="flex flex-col h-full animate-fade-in-up">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-sm text-white">{result.distance} km trip</span>
              {result.stops > 0 ? (
                 <span className="text-warning text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-warning bg-opacity-20 rounded">
                   {result.stops} STOP NEEDED
                 </span>
              ) : (
                 <span className="text-primary text-[10px] uppercase tracking-wider font-bold px-2 py-1 bg-primary bg-opacity-20 rounded">
                   NO STOPS
                 </span>
              )}
            </div>
            
            <div className="flex items-start gap-2 text-xs text-text-muted mb-4 bg-dark bg-opacity-30 p-2 rounded border border-glass">
               <BatteryCharging size={14} className="shrink-0 mt-0.5 text-primary"/>
               <p className="m-0 leading-tight">{result.suggestion}</p>
            </div>

            {/* Terrain Route Comparison */}
            <div className="flex-1 flex flex-col">
               <h4 className="text-[10px] font-bold text-text-muted mb-2 uppercase tracking-wider">Topographic Variants</h4>
               <div className="flex flex-col gap-2">
                  {result.routes.map(route => (
                     <div key={route.id} className={`p-2.5 rounded-lg border ${result.recommendedRouteId === route.id ? 'border-primary bg-primary bg-opacity-10' : 'border-glass bg-dark bg-opacity-40'} flex justify-between items-center transition-all`}>
                        <div className="flex flex-col gap-1">
                           <span className={`text-[11px] uppercase tracking-wide font-bold ${result.recommendedRouteId === route.id ? 'text-primary' : 'text-white'}`}>{route.type}</span>
                           <span className="text-[10px] text-text-muted">{route.distance} km total</span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                           <span className="text-[9px] text-text-muted uppercase tracking-wider">Energy Cons.</span>
                           <span className={`text-[11px] font-bold ${route.energyCost > route.distance ? 'text-danger' : 'text-primary'}`}>{route.energyCost.toFixed(0)} kWh</span>
                        </div>
                     </div>
                  ))}
               </div>
               <p className="text-[9px] text-text-muted mt-3 mb-0 leading-tight">
                 *AI Recommendation: <strong className="text-primary">{result.routes.find(r => r.id === result.recommendedRouteId)?.type}</strong> minimizes auxiliary draw.
               </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TripPlanner;
