import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Car, Bike, BatteryCharging } from 'lucide-react';

const VehicleDetails = () => {
  const [type, setType] = useState('car');
  const [brand, setBrand] = useState('');
  const [maxRange, setMaxRange] = useState('');
  const [currentCharge, setCurrentCharge] = useState('');
  
  const { setVehicle, user } = useAppContext();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (brand && maxRange && currentCharge) {
      setVehicle({
        type,
        brand,
        maxRange: Number(maxRange),
        currentCharge: Number(currentCharge),
      });
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-panel auth-card">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary bg-opacity-20 flex items-center justify-center mx-auto mb-4 border border-glass">
            <BatteryCharging size={32} color="var(--primary)" />
          </div>
          <h2 className="text-2xl font-bold font-heading m-0 mb-2">Welcome, {user?.name?.split(' ')[0]}</h2>
          <p className="text-sm text-text-muted m-0">Configure your vehicle specs to enable intelligent routing.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          
          {/* Vehicle Type Toggle */}
          <div className="flex gap-4">
            <div 
              className={`flex-1 p-4 rounded-xl flex items-center justify-center gap-3 cursor-pointer transition-all duration-300 border ${type === 'car' ? 'bg-primary bg-opacity-10 border-primary shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-dark bg-opacity-50 border-glass hover:border-[rgba(255,255,255,0.2)]'}`}
              onClick={() => setType('car')}
            >
              <Car size={24} color={type === 'car' ? 'var(--primary)' : 'var(--text-muted)'} />
              <span className={`font-semibold ${type === 'car' ? 'text-primary' : 'text-text-muted'}`}>Car</span>
            </div>
            
            <div 
              className={`flex-1 p-4 rounded-xl flex items-center justify-center gap-3 cursor-pointer transition-all duration-300 border ${type === 'bike' ? 'bg-primary bg-opacity-10 border-primary shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-dark bg-opacity-50 border-glass hover:border-[rgba(255,255,255,0.2)]'}`}
              onClick={() => setType('bike')}
            >
              <Bike size={24} color={type === 'bike' ? 'var(--primary)' : 'var(--text-muted)'} />
              <span className={`font-semibold ${type === 'bike' ? 'text-primary' : 'text-text-muted'}`}>Bike</span>
            </div>
          </div>

          <div className="input-group m-0 gap-2">
            <label className="text-sm font-semibold text-text-muted m-0" htmlFor="brand">Brand / Model Name</label>
            <input 
              type="text" 
              id="brand"
              className="input-field" 
              placeholder="e.g. Tesla Model 3 / Ather 450X" 
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="input-group m-0 gap-2">
              <label className="text-sm font-semibold text-text-muted m-0" htmlFor="maxRange">Max Range (km)</label>
              <input 
                type="number" 
                id="maxRange"
                className="input-field" 
                placeholder="e.g. 600" 
                min="10"
                value={maxRange}
                onChange={(e) => setMaxRange(e.target.value)}
                required
              />
            </div>
            
            <div className="input-group m-0 gap-2">
              <label className="text-sm font-semibold text-text-muted m-0" htmlFor="currentCharge">Current Charge (%)</label>
              <input 
                type="number" 
                id="currentCharge"
                className="input-field" 
                placeholder="e.g. 80" 
                min="1"
                max="100"
                value={currentCharge}
                onChange={(e) => setCurrentCharge(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-2 py-4 text-base">
            Start Navigation
          </button>
        </form>
      </div>
    </div>
  );
};

export default VehicleDetails;
