import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, Lock, Mail, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoUser = () => {
    setEmail('user@railway.com');
    setPassword('user123');
  };

  const handleQuickDemoAdmin = () => {
    setEmail('admin@railway.com');
    setPassword('admin123');
  };

  return (
    <div style={{ maxWidth: '420px', margin: '40px auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div className="brand-emblem" style={{ margin: '0 auto 10px', width: '44px', height: '44px' }}>
            <Lock size={24} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--railway-navy)' }}>Passenger Login</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Sign in to book tickets and manage reservations</p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
            <LogIn size={16} /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary-red)', fontWeight: 600 }}>
            Register here
          </Link>
        </div>

        {/* Demo Credential Buttons for easy testing & interview demonstration */}
        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-light)', fontSize: '12px' }}>
          <div style={{ color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600, textAlign: 'center' }}>
            QUICK DEMO CREDENTIALS:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button type="button" onClick={handleQuickDemoUser} className="btn btn-secondary btn-sm">
              Demo Passenger
            </button>
            <button type="button" onClick={handleQuickDemoAdmin} className="btn btn-secondary btn-sm">
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
