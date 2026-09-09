import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, Search, AlertCircle, Info, Calendar, Train } from 'lucide-react';
import BookingCard from '../components/BookingCard';

export default function PnrStatus() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pnrInput, setPnrInput] = useState(searchParams.get('pnr') || '');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const pnrParam = searchParams.get('pnr');
    if (pnrParam) {
      setPnrInput(pnrParam);
      fetchPnrStatus(pnrParam);
    }
  }, [searchParams]);

  const fetchPnrStatus = async (pnrToQuery) => {
    if (!pnrToQuery || !pnrToQuery.trim()) return;

    setError('');
    setBooking(null);
    setLoading(true);

    try {
      const res = await axios.get(`/api/bookings/pnr/${encodeURIComponent(pnrToQuery.trim().toUpperCase())}`);
      setBooking(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid PNR number or booking not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (pnrInput.trim()) {
      setSearchParams({ pnr: pnrInput.trim().toUpperCase() });
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div className="brand-emblem" style={{ margin: '0 auto 10px', width: '44px', height: '44px' }}>
            <CheckCircle2 size={24} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--railway-navy)' }}>
            Passenger Name Record (PNR) Status Enquiry
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Check real-time live status of your railway ticket reservation
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', maxWidth: '500px', margin: '0 auto 16px' }}>
          <input
            type="text"
            required
            className="form-control"
            placeholder="Enter 10-digit PNR Number (e.g. PNR3829104)"
            value={pnrInput}
            onChange={(e) => setPnrInput(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
            <Search size={16} /> {loading ? 'Fetching...' : 'Get Status'}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {loading && (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Contacting Railway PRS database for PNR status...
        </div>
      )}

      {booking && (
        <div>
          <div className="alert alert-info" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Info size={18} />
            <span>PNR status fetched live from Central Railway Reservation System.</span>
          </div>

          <BookingCard booking={booking} onCancel={() => {}} />
        </div>
      )}
    </div>
  );
}
