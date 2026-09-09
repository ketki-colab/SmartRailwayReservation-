import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SearchTrains from './pages/SearchTrains';
import BookTicket from './pages/BookTicket';
import MyBookings from './pages/MyBookings';
import PnrStatus from './pages/PnrStatus';
import WaitlistPrediction from './pages/WaitlistPrediction';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/search" element={<SearchTrains />} />
              <Route path="/pnr-status" element={<PnrStatus />} />
              <Route path="/waitlist-prediction" element={<WaitlistPrediction />} />

              {/* Protected User Routes */}
              <Route
                path="/book-ticket/:trainId"
                element={
                  <ProtectedRoute>
                    <BookTicket />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="footer">
            <div className="footer-inner">
              <p>© {new Date().getFullYear()} Indian Railways Smart Reservation & Waitlist Prediction System.</p>
              <p style={{ fontSize: '11px', marginTop: '4px' }}>
                Center for Railway Information Systems (CRIS) Simulation Portal
              </p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
