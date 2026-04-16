import React, { useState, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';
import { Navigation, Star, BatteryCharging, ChevronRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const containerStyle = { width: '100%', height: '100%', borderRadius: '16px' };

const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  styles: [
    { elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1e293b' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#334155' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0f172a' }] },
    { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#cbd5e1' }] },
    { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
    { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
    { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  ]
};

const NavigationMap = () => {
  const { userLocation, vehicle, tripPlan, activeRoute, setActiveRoute } = useAppContext();
  const [map, setMap] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [directions, setDirections] = useState(null);

  const apiKey = "AIzaSyAUPiIkkoXeo-Cv9IaQaUYLUKUDvnwlbj8";

  // 5. Validate that the API key is being correctly read (temporary console.log)
  console.log("Google Maps API Key detected:", apiKey ? "Loaded successfully" : "Missing");

  // 6. Ensure the Google Maps API is loaded cautiously
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey || "", // Prevents crash if undefined, UI handles it gracefully
  });

  // 4. Log meaningful errors in the console if the API fails to load
  useEffect(() => {
    if (!apiKey) {
      console.error("CRITICAL ERROR: VITE_GOOGLE_MAPS_API_KEY is not defined in your .env file.");
    }
    if (loadError) {
      console.error("Google Maps API failed to load. Details:", loadError);
    }
  }, [apiKey, loadError]);

  // Real-time auto-refresh stations logic mock
  const [stations] = useState(() => {
    if (!userLocation) return [];
    return [
      { id: 1, name: 'VoltCharge Fast Station A', lat: userLocation.lat + 0.015, lng: userLocation.lng + 0.02, power: '150kW', distance: '2.1 km', cost: '$0.35/kWh', rating: 4.8 },
      { id: 2, name: 'EcoCharge Hub B', lat: userLocation.lat - 0.02, lng: userLocation.lng + 0.01, power: '50kW', distance: '3.5 km', cost: '$0.28/kWh', rating: 4.2 },
      { id: 3, name: 'SuperCharger Plaza C', lat: userLocation.lat + 0.025, lng: userLocation.lng - 0.015, power: '250kW', distance: '4.2 km', cost: '$0.40/kWh', rating: 4.9 },
      { id: 4, name: 'City Grid Charge D', lat: userLocation.lat - 0.01, lng: userLocation.lng - 0.02, power: '22kW', distance: '1.8 km', cost: 'Free', rating: 3.9 },
    ];
  });

  const calculateRoute = (station) => {
    if (!window.google) return;
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: userLocation,
        destination: { lat: station.lat, lng: station.lng },
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
          setSelectedStation(station);
        }
      }
    );
  };

  useEffect(() => {
    if (activeRoute && window.google && isLoaded) {
      calculateRoute(activeRoute);
      if (setActiveRoute) {
        setActiveRoute(null);
      }
    }
  }, [activeRoute, isLoaded, setActiveRoute]);

  // AI Trip Planner Listener
  useEffect(() => {
    if (tripPlan && window.google && isLoaded) {
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin: userLocation,
          destination: tripPlan.destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            setDirections(result);
            setSelectedStation(null); // Just show the route without specific charging station pop-up
          }
        }
      );
    }
  }, [tripPlan, isLoaded, userLocation]);

  if (!apiKey) {
    return (
      <div className="glass-panel flex flex-col justify-center items-center h-full gap-3 p-6 text-center border-warning bg-opacity-20 bg-warning">
        <AlertTriangle size={36} className="text-warning" />
        <div>
          <h3 className="text-white font-bold text-lg m-0">API Key Missing</h3>
          <p className="text-text-muted text-sm mt-1 mb-0">Please set VITE_GOOGLE_MAPS_API_KEY in your .env file.</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="glass-panel flex flex-col justify-center items-center h-full gap-3 p-6 text-center border-danger bg-opacity-20 bg-danger">
        <AlertTriangle size={36} className="text-danger" />
        <div>
          <h3 className="text-white font-bold text-lg m-0">Map Failed to Load</h3>
          <p className="text-text-muted text-sm mt-1 mb-0">Check console for errors. Review API key permissions & billing.</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) return <div className="glass-panel flex-center h-full"><div className="loader text-primary">Loading Map Interface...</div></div>;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={userLocation}
        zoom={tripPlan ? 11 : 13}
        onLoad={map => setMap(map)}
        options={mapOptions}
      >
        <Marker
          position={userLocation}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#3b82f6',
            fillOpacity: 1,
            strokeWeight: 3,
            strokeColor: '#ffffff',
          }}
        />

        {stations.map(station => (
          <Marker
            key={station.id}
            position={{ lat: station.lat, lng: station.lng }}
            onClick={() => calculateRoute(station)}
            icon={{
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="#10b981" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="3" fill="white"/></svg>'),
              scaledSize: new window.google.maps.Size(36, 36),
            }}
          />
        ))}

        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: { strokeColor: '#10b981', strokeWeight: 6, strokeOpacity: 0.9 }
            }}
          />
        )}

        {selectedStation && (
          <InfoWindow
            position={{ lat: selectedStation.lat, lng: selectedStation.lng }}
            onCloseClick={() => { setSelectedStation(null); setDirections(null); }}
          >
            <div className="p-1" style={{ color: '#0f172a', fontFamily: 'var(--font-body)', minWidth: '220px' }}>
              <div className="flex justify-between items-center mb-1">
                <h4 className="font-bold text-base m-0">{selectedStation.name}</h4>
                <span className="flex items-center text-xs font-semibold bg-gray-100 rounded px-1"><Star size={12} fill="#f59e0b" color="#f59e0b" className="mr-1" />{selectedStation.rating}</span>
              </div>
              <p className="text-xs text-gray-500 m-0 mb-3">{selectedStation.distance} away • {selectedStation.power} • {selectedStation.cost}</p>
              <button
                onClick={() => calculateRoute(selectedStation)}
                className="w-full bg-[#10b981] text-white py-2 rounded-lg font-semibold text-sm hover:bg-[#059669] transition flex-center gap-2 border-none cursor-pointer"
              >
                <Navigation size={16} /> Start Navigation
              </button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Floating Active Navigation Bar */}
      {selectedStation && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass-panel p-4 flex items-center gap-4 z-10 w-[90%] max-w-sm" style={{ backdropFilter: 'blur(20px)' }}>
          <div className="flex-center w-12 h-12 bg-primary bg-opacity-20 rounded-xl">
            <Navigation size={24} color="var(--primary)" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-white text-sm m-0">To {selectedStation.name}</h4>
            {directions?.routes?.[0]?.legs?.[0] && (
              <p className="text-xs text-text-muted mt-1 m-0">
                {directions.routes[0].legs[0].distance.text} • {directions.routes[0].legs[0].duration.text} ETA
              </p>
            )}
          </div>
          <button className="bg-transparent border-none text-text-muted hover:text-white cursor-pointer" onClick={() => { setSelectedStation(null); setDirections(null); }}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
export default NavigationMap;
