import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import VehicleDetails from './pages/VehicleDetails';
import Dashboard from './pages/Dashboard';
import { useAppContext } from './context/AppContext';

// Protected Route Component
const ProtectedRoute = ({ children, requireVehicle = false }) => {
  const { user, vehicle } = useAppContext();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireVehicle && !vehicle) {
    return <Navigate to="/vehicle-setup" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/vehicle-setup" 
            element={
              <ProtectedRoute>
                <VehicleDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute requireVehicle={true}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
