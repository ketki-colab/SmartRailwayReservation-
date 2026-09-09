import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Ticket, Search, AlertCircle, CheckCircle2 } from 'lucide-react';
import BookingCard from '../components/BookingCard';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [notification, setNotification] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/bookings/my-bookings');
      setBookings(res.data);
    } catch (err) {
      setError('Failed to fetch your bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setError('');
    setNotification('');
    try {
      const res = await axios.put(`/api/bookings/${bookingId}/cancel`);
      setNotification(res.data.message || 'Ticket cancelled successfully. Refund initiated.');
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel ticket.');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'ALL') return true;
    if (filter === 'CONFIRMED') return b.status === 'CONFIRMED';
    if (filter === 'WAITLIST') return b.status === 'WAITLIST' || b.status === 'RAC';
    if (filter === 'CANCELLED') return b.status === 'CANCELLED';
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--railway-navy)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Ticket size={22} color="var(--primary-red)" /> My Bookings & E-Tickets
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Manage your reservations, check status, or cancel tickets</p>
        </div>

        <Link to="/" className="btn btn-primary btn-sm">
          <Search size={14} /> Book New Ticket
        </Link>
      </div>

      {notification && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} /> {notification}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['ALL', 'CONFIRMED', 'WAITLIST', 'CANCELLED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`btn btn-sm ${filter === tab ? 'btn-primary' : 'btn-secondary'}`}
          >
            {tab === 'ALL' ? 'All Tickets' : tab === 'WAITLIST' ? 'RAC / Waitlist' : tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading your travel history...
        </div>
      ) : filteredBookings.length > 0 ? (
        <div>
          {filteredBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={handleCancelBooking} />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Ticket size={44} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--railway-navy)', marginBottom: '6px' }}>
            No Bookings Found
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            You have no reservations under the "{filter}" category.
          </p>
          <Link to="/" className="btn btn-primary">
            Search & Book Trains
          </Link>
        </div>
      )}
    </div>
  );
}
