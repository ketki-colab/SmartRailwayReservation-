import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, Train, ArrowRightLeft, Calendar, Frown } from 'lucide-react';
import TrainCard from '../components/TrainCard';

export default function SearchTrains() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [source, setSource] = useState(searchParams.get('source') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [journeyDate, setJourneyDate] = useState(
    searchParams.get('date') || new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState([]);

  useEffect(() => {
    fetchTrains();
    fetchStations();
  }, [searchParams]);

  const fetchStations = async () => {
    try {
      const res = await axios.get('/api/trains/stations');
      setStations(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTrains = async () => {
    const src = searchParams.get('source') || '';
    const dst = searchParams.get('destination') || '';
    
    setLoading(true);
    try {
      const res = await axios.get(`/api/trains/search?source=${encodeURIComponent(src)}&destination=${encodeURIComponent(dst)}`);
      setTrains(res.data);
    } catch (err) {
      console.error('Error fetching trains', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({
      source: source.trim(),
      destination: destination.trim(),
      date: journeyDate
    });
  };

  const handleSwap = () => {
    const temp = source;
    setSource(destination);
    setDestination(temp);
  };

  return (
    <div>
      {/* Top Filter / Search Bar */}
      <div className="card" style={{ marginBottom: '20px', padding: '16px 20px' }}>
        <form onSubmit={handleSearchSubmit}>
          <div className="search-grid" style={{ alignItems: 'flex-end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">From Station</label>
              <input
                type="text"
                list="search-stations"
                className="form-control"
                placeholder="Source Station"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>To Station</label>
                <button
                  type="button"
                  onClick={handleSwap}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--railway-blue)',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  <ArrowRightLeft size={12} /> Swap
                </button>
              </div>
              <input
                type="text"
                list="search-stations"
                className="form-control"
                placeholder="Destination Station"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Journey Date</label>
              <input
                type="date"
                className="form-control"
                value={journeyDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setJourneyDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '38px' }}>
              <Search size={16} /> Modify Search
            </button>
          </div>

          <datalist id="search-stations">
            {stations.map((st, i) => (
              <option key={i} value={st} />
            ))}
          </datalist>
        </form>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--railway-navy)' }}>
          Available Trains {source && destination && `(${source} ➔ ${destination})`}
        </h2>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>
          {trains.length} Train{trains.length === 1 ? '' : 's'} Found
        </span>
      </div>

      {/* Trains List */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Fetching train schedules and seat availability...
        </div>
      ) : trains.length > 0 ? (
        <div>
          {trains.map((train) => (
            <TrainCard key={train.id} train={train} journeyDate={journeyDate} />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Frown size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--railway-navy)', marginBottom: '6px' }}>
            No Direct Trains Found
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            We couldn't find any direct trains between "{source}" and "{destination}".
          </p>
          <button
            onClick={() => {
              setSource('');
              setDestination('');
              setSearchParams({});
            }}
            className="btn btn-secondary"
          >
            View All Available Trains
          </button>
        </div>
      )}
    </div>
  );
}
