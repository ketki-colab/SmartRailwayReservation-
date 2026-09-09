import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Train, Search, Ticket, CheckCircle2, TrendingUp, ShieldAlert, LogIn, LogOut, UserPlus, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo">
          <div className="brand-emblem">
            <Train size={22} />
          </div>
          <div className="brand-text">
            <h1>INDIAN RAILWAYS</h1>
            <p>Smart Reservation Portal</p>
          </div>
        </Link>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                <Search size={16} /> Search Trains
              </NavLink>
            </li>
            <li>
              <NavLink to="/pnr-status" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <CheckCircle2 size={16} /> PNR Enquiry
              </NavLink>
            </li>
            <li>
              <NavLink to="/waitlist-prediction" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <TrendingUp size={16} /> WL Prediction
              </NavLink>
            </li>

            {user && (
              <li>
                <NavLink to="/my-bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Ticket size={16} /> My Bookings
                </NavLink>
              </li>
            )}

            {isAdmin && (
              <li>
                <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <ShieldAlert size={16} /> Admin Portal
                </NavLink>
              </li>
            )}

            {user ? (
              <li style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
                <span className="user-badge">
                  <User size={14} /> {user.name} {isAdmin && '(Admin)'}
                </span>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Logout">
                  <LogOut size={14} /> Logout
                </button>
              </li>
            ) : (
              <li style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '12px' }}>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  <LogIn size={14} /> Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  <UserPlus size={14} /> Register
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
