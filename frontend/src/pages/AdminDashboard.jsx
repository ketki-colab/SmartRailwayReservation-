import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, PlusCircle, Train, Users, DollarSign, BarChart3, AlertCircle, CheckCircle2, Trash2, Edit3 } from 'lucide-react';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [trains, setTrains] = useState([]);
  const [selectedTrainForManifest, setSelectedTrainForManifest] = useState('');
  const [manifestPassengers, setManifestPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('STATS'); // 'STATS', 'MANAGE_TRAINS', 'MANIFEST'
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Add Train Form State
  const [newTrain, setNewTrain] = useState({
    trainNumber: '',
    trainName: '',
    sourceStation: '',
    destinationStation: '',
    departureTime: '08:00',
    arrivalTime: '20:00',
    totalSeats: 50,
    racCapacity: 5,
    waitlistCapacity: 10,
    fare: 650.0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, trainsRes] = await Promise.all([
        axios.get('/api/admin/summary'),
        axios.get('/api/trains')
      ]);
      setSummary(summaryRes.data);
      setTrains(trainsRes.data);
      if (trainsRes.data.length > 0) {
        setSelectedTrainForManifest(trainsRes.data[0].id);
        fetchManifest(trainsRes.data[0].id);
      }
    } catch (err) {
      setError('Failed to fetch admin overview data. Ensure you have Admin privileges.');
    } finally {
      setLoading(false);
    }
  };

  const fetchManifest = async (trainId) => {
    if (!trainId) return;
    setManifestLoading(true);
    try {
      const res = await axios.get(`/api/admin/manifest/${trainId}`);
      setManifestPassengers(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setManifestLoading(false);
    }
  };

  const handleManifestTrainChange = (trainId) => {
    setSelectedTrainForManifest(trainId);
    fetchManifest(trainId);
  };

  const handleAddTrain = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      await axios.post('/api/trains', newTrain);
      setSuccessMsg(`Train ${newTrain.trainNumber} - ${newTrain.trainName} added successfully!`);
      setNewTrain({
        trainNumber: '',
        trainName: '',
        sourceStation: '',
        destinationStation: '',
        departureTime: '08:00',
        arrivalTime: '20:00',
        totalSeats: 50,
        racCapacity: 5,
        waitlistCapacity: 10,
        fare: 650.0
      });
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add new train.');
    }
  };

  const handleDeleteTrain = async (trainId, trainName) => {
    if (window.confirm(`Are you sure you want to delete train "${trainName}"?`)) {
      try {
        await axios.delete(`/api/trains/${trainId}`);
        setSuccessMsg(`Train "${trainName}" deleted successfully.`);
        fetchDashboardData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete train.');
      }
    }
  };

  if (loading) {
    return <div className="card" style={{ textAlign: 'center', padding: '50px' }}>Loading Admin Portal...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--railway-navy)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={22} color="var(--primary-red)" /> Railway Administration & Operations
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Real-time revenue monitoring, occupancy reports, and train management</p>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--primary-red)' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            TOTAL REVENUE
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary-red)', marginTop: '4px' }}>
            ₹{summary?.totalRevenue?.toFixed(2) || '0.00'}
          </div>
          <div style={{ fontSize: '11px', color: '#15803d', marginTop: '2px' }}>From Confirmed Reservations</div>
        </div>

        <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--railway-navy)' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            TOTAL BOOKINGS
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--railway-navy)', marginTop: '4px' }}>
            {summary?.totalBookings || 0}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>All Tickets in Database</div>
        </div>

        <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid #1e40af' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            ACTIVE TRAINS
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#1e40af', marginTop: '4px' }}>
            {summary?.totalTrains || 0}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Operational Routes</div>
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
        <button
          onClick={() => setActiveTab('STATS')}
          className={`btn btn-sm ${activeTab === 'STATS' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <BarChart3 size={14} /> Train Occupancy & Revenue
        </button>
        <button
          onClick={() => setActiveTab('MANAGE_TRAINS')}
          className={`btn btn-sm ${activeTab === 'MANAGE_TRAINS' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Train size={14} /> Manage Trains
        </button>
        <button
          onClick={() => setActiveTab('MANIFEST')}
          className={`btn btn-sm ${activeTab === 'MANIFEST' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Users size={14} /> Passenger Manifest
        </button>
      </div>

      {/* Tab 1: Train Stats & Occupancy */}
      {activeTab === 'STATS' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Train Wise Performance & Occupancy Report</h3>
          </div>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Train #</th>
                  <th>Train Name</th>
                  <th>Route</th>
                  <th>Total Seats</th>
                  <th>Available</th>
                  <th>Occupancy %</th>
                  <th>Bookings</th>
                  <th>Est. Revenue</th>
                </tr>
              </thead>
              <tbody>
                {summary?.trainStats?.map((t, idx) => (
                  <tr key={idx}>
                    <td><span className="train-number">{t.trainNumber}</span></td>
                    <td style={{ fontWeight: 600 }}>{t.trainName}</td>
                    <td>{t.source} ➔ {t.destination}</td>
                    <td>{t.totalSeats}</td>
                    <td>
                      <span className={`status-chip ${t.availableSeats > 0 ? 'status-available' : 'status-waitlist'}`}>
                        {t.availableSeats}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '60px', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, t.occupancyRate)}%`, height: '100%', background: t.occupancyRate > 80 ? '#dc2626' : '#15803d' }}></div>
                        </div>
                        <span style={{ fontWeight: 600 }}>{t.occupancyRate}%</span>
                      </div>
                    </td>
                    <td>{t.totalBookings}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-red)' }}>₹{t.estimatedRevenue?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Trains & Add New Train */}
      {activeTab === 'MANAGE_TRAINS' && (
        <div>
          {/* Add Train Form */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <PlusCircle size={18} color="var(--primary-red)" /> Add New Train Schedule
              </h3>
            </div>
            <form onSubmit={handleAddTrain}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Train Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 12953"
                    className="form-control"
                    value={newTrain.trainNumber}
                    onChange={(e) => setNewTrain({ ...newTrain, trainNumber: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Train Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. August Kranti Rajdhani"
                    className="form-control"
                    value={newTrain.trainName}
                    onChange={(e) => setNewTrain({ ...newTrain, trainName: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Source Station</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mumbai Central"
                    className="form-control"
                    value={newTrain.sourceStation}
                    onChange={(e) => setNewTrain({ ...newTrain, sourceStation: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Destination Station</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hazrat Nizamuddin"
                    className="form-control"
                    value={newTrain.destinationStation}
                    onChange={(e) => setNewTrain({ ...newTrain, destinationStation: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Departure Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={newTrain.departureTime}
                    onChange={(e) => setNewTrain({ ...newTrain, departureTime: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Arrival Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={newTrain.arrivalTime}
                    onChange={(e) => setNewTrain({ ...newTrain, arrivalTime: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Total Seats</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-control"
                    value={newTrain.totalSeats}
                    onChange={(e) => setNewTrain({ ...newTrain, totalSeats: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Ticket Fare (₹)</label>
                  <input
                    type="number"
                    min="50"
                    step="10"
                    required
                    className="form-control"
                    value={newTrain.fare}
                    onChange={(e) => setNewTrain({ ...newTrain, fare: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <PlusCircle size={16} /> Save & Deploy Train
                </button>
              </div>
            </form>
          </div>

          {/* Existing Trains List */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">All Registered Trains</h3>
            </div>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Train #</th>
                    <th>Train Name</th>
                    <th>Source</th>
                    <th>Destination</th>
                    <th>Timing</th>
                    <th>Seats</th>
                    <th>Fare</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {trains.map((t) => (
                    <tr key={t.id}>
                      <td><span className="train-number">{t.trainNumber}</span></td>
                      <td style={{ fontWeight: 600 }}>{t.trainName}</td>
                      <td>{t.sourceStation}</td>
                      <td>{t.destinationStation}</td>
                      <td>{t.departureTime} - {t.arrivalTime}</td>
                      <td>{t.availableSeats} / {t.totalSeats}</td>
                      <td style={{ fontWeight: 700, color: 'var(--primary-red)' }}>₹{t.fare?.toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteTrain(t.id, t.trainName)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#dc2626' }}
                          title="Delete Train"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Passenger Manifest */}
      {activeTab === 'MANIFEST' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Train Passenger Manifest</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600 }}>Select Train:</span>
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={selectedTrainForManifest}
                onChange={(e) => handleManifestTrainChange(e.target.value)}
              >
                {trains.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trainNumber} - {t.trainName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {manifestLoading ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              Loading manifest list...
            </div>
          ) : manifestPassengers.length > 0 ? (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Passenger Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Berth / Seat No.</th>
                  </tr>
                </thead>
                <tbody>
                  {manifestPassengers.map((p, idx) => (
                    <tr key={p.id || idx}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>{p.age}</td>
                      <td>{p.gender}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--railway-navy)' }}>
                          {p.seatNumber || 'CNF'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              No passengers registered for this train yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
