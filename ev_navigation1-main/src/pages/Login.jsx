import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Zap } from 'lucide-react';

const Login = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { setUser } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (name && email) {
      setUser({ name, email });
      navigate('/vehicle-setup');
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-panel auth-card">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-primary bg-opacity-20 flex items-center justify-center mx-auto mb-4 border border-[rgba(16,185,129,0.3)] shadow-[0_0_30px_rgba(16,185,129,0.2)]">
            <Zap size={40} color="var(--primary)" />
          </div>
          <h1 className="text-3xl font-bold font-heading m-0 mb-2"><span className="text-gradient">VoltNav System</span></h1>
          <p className="text-sm text-text-muted m-0">Intelligent EV Navigation & Monitoring</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="input-group m-0 gap-2">
            <label className="text-sm font-semibold text-text-muted m-0" htmlFor="name">Full Name</label>
            <input 
              type="text" 
              id="name"
              className="input-field" 
              placeholder="e.g. John Doe" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group m-0 gap-2">
            <label className="text-sm font-semibold text-text-muted m-0" htmlFor="email">Email Address</label>
            <input 
              type="email" 
              id="email"
              className="input-field" 
              placeholder="john@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-2 py-4 text-base tracking-wide">
            Access Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
