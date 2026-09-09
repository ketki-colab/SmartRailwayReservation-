import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Train, ArrowRightLeft, Calendar, ShieldCheck, TrendingUp, CheckCircle, RefreshCw, ArrowRight } from 'lucide-react';
import TrainCard from '../components/TrainCard';

export default function Home() {
  const navigate = useNavigate();
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [journeyDate, setJourneyDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [pnrInput, setPnrInput] = useState('');
  const [popularTrains, setPopularTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [trainsRes, stationsRes] = await Promise.all([
        axios.get('/api/trains'),
        axios.get('/api/trains/stations').catch(() => ({ data: [] }))
      ]);
      setPopularTrains(trainsRes.data.slice(0, 4));
      setStations(stationsRes.data);
    } catch (err) {
      console.error('Error fetching initial trains', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${journeyDate}`);
  };

  const handleSwapStations = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  const handlePnrSearch = (e) => {
    e.preventDefault();
    if (pnrInput.trim()) {
      navigate(`/pnr-status?pnr=${encodeURIComponent(pnrInput.trim().toUpperCase())}`);
    }
  };

  return (
    <div>
      {/* Railway Search Banner */}
      <div className="search-banner">
        <h2>BOOK YOUR TRAIN TICKET</h2>
        <p>Official Indian Railways Passenger Reservation & Real-time Waitlist System</p>

        <form onSubmit={handleSearch}>
          <div className="search-grid">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ color: 'white' }}>FROM STATION</label>
              <input
                type="text"
                list="station-list"
                className="form-control"
                placeholder="e.g. New Delhi, Mumbai Central"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0, position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" style={{ color: 'white' }}>TO STATION</label>
                <button
                  type="button"
                  onClick={handleSwapStations}
                  title="Swap Stations"
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    marginBottom: '4px'
                  }}
                >
                  <ArrowRightLeft size={12} /> Swap
                </button>
              </div>
              <input
                type="text"
                list="station-list"
                className="form-control"
                placeholder="e.g. Varanasi Jn, Mumbai Central"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ color: 'white' }}>JOURNEY DATE</label>
              <input
                type="date"
                className="form-control"
                value={journeyDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setJourneyDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '38px', padding: '0 24px', backgroundColor: '#b91c1c' }}>
              <Search size={16} /> Search
            </button>
          </div>

          <datalist id="station-list">
            {stations.map((st, i) => (
              <option key={i} value={st} />
            ))}
          </datalist>
        </form>
      </div>

      {/* Quick Services Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* PNR Search Card */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={18} color="var(--primary-red)" /> Quick PNR Enquiry
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '14px' }}>
            Enter your 10-character PNR to verify current booking, coach, and RAC/Waitlist status.
          </p>
          <form onSubmit={handlePnrSearch} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Enter PNR Number (e.g. PNR5412890)"
              value={pnrInput}
              onChange={(e) => setPnrInput(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary">
              Check Status
            </button>
          </form>
        </div>

        {/* WL Prediction Promo Card */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="#b45309" /> Waitlist Confirmation Predictor
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '14px' }}>
            Calculate historical probability of your RAC/WL ticket transitioning to Confirmed status.
          </p>
          <button onClick={() => navigate('/waitlist-prediction')} className="btn btn-secondary" style={{ width: '100%' }}>
            Open Prediction Engine <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Popular Trains Section */}
      <div className="card">
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Train size={18} color="var(--primary-red)" /> Popular Daily Express Trains
          </div>
          <button onClick={() => navigate('/search')} className="btn btn-secondary btn-sm">
            View All Trains
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            Loading available train routes...
          </div>
        ) : (
          <div>
            {popularTrains.map((train) => (
              <TrainCard key={train.id} train={train} journeyDate={journeyDate} />
            ))}
          </div>
        )}
      </div>

      {/* Railway Information Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginTop: '20px' }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--railway-navy)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <ShieldCheck size={16} color="#15803d" /> Confirmed Berth Allocation
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Real-time seat allocation with instant berth assignment upon booking.
          </p>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--railway-navy)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <RefreshCw size={16} color="#1d4ed8" /> Automatic RAC & WL Queue
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Dynamic cascading promotions automatically upgrade RAC and Waitlist tickets upon cancellation.
          </p>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--railway-navy)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <CheckCircle size={16} color="var(--primary-red)" /> Instant Refund Processing
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Cancelled reservations receive instantaneous automated ledger refund recording.
          </p>
        </div>
      </div>
    </div>
  );
}
