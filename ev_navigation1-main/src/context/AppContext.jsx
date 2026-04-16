import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { name: string }
  const [vehicle, setVehicle] = useState(null); // { brand: string, type: 'car' | 'bike', maxRange: number, currentCharge: number }
  const [batteryLogs, setBatteryLogs] = useState([]);
  
  // Eco Score System
  const [ecoScore, setEcoScore] = useState(85);

  // Focus Trip Planner
  const [tripPlan, setTripPlan] = useState(null);

  // Active Navigation Route
  const [activeRoute, setActiveRoute] = useState(null);

  // Mock initial location (e.g. San Francisco)
  const defaultLocation = { lat: 37.7749, lng: -122.4194 };
  const [userLocation, setUserLocation] = useState(defaultLocation);

  const value = {
    user,
    setUser,
    vehicle,
    setVehicle,
    userLocation,
    setUserLocation,
    batteryLogs,
    setBatteryLogs,
    ecoScore,
    setEcoScore,
    tripPlan,
    setTripPlan,
    activeRoute,
    setActiveRoute
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
