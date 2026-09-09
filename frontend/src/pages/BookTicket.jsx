import React, { useState, useEffect, useContext } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Train, User, UserPlus, Trash2, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft, Ticket } from 'lucide-react';

export default function BookTicket() {
  const { trainId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [train, setTrain] = useState(null);
  const [journeyDate, setJourneyDate] = useState(
    searchParams.get('date') || new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [passengers, setPassengers] = useState([
    { name: user?.name || '', age: 28, gender: 'Male' }
  ]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    fetchTrain();
  }, [trainId]);

  const fetchTrain = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/trains/${trainId}`);
      setTrain(res.data);
    } catch (err) {
      setError('Failed to load train details.');
    } finally {
      setLoading(false);
    }
  };

  const handlePassengerChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const addPassenger = () => {
    if (passengers.length >= 6) {
      alert('Maximum 6 passengers allowed per booking.');
      return;
    }
    setPassengers([...passengers, { name: '', age: 25, gender: 'Male' }]);
  };

  const removePassenger = (index) => {
    if (passengers.length === 1) {
      alert('At least one passenger is required.');
      return;
    }
    setPassengers(passengers.filter((_, i) => i !== index));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    for (let p of passengers) {
      if (!p.name.trim()) {
        setError('Please provide names for all passengers.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await axios.post('/api/bookings', {
        trainId: Number(trainId),
        journeyDate,
        passengers: passengers.map(p => ({
          name: p.name.trim(),
          age: Number(p.age),
          gender: p.gender
        }))
      });

      setBookingSuccess(res.data.booking || res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="card" style={{ textAlign: 'center', padding: '50px' }}>Loading train details...</div>;
  }

  if (!train) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <p>Train not found.</p>
        <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginTop: '10px' }}>
          Back to Train Search
        </button>
      </div>
    );
  }

  // If Booking is Successful, display the official E-Ticket Confirmation Card
  if (bookingSuccess) {
    return (
      <div style={{ maxWidth: '750px', margin: '20px auto' }}>
        <div className="alert alert-success" style={{ marginBottom: '20px' }}>
          <CheckCircle2 size={20} />
          <span style={{ fontWeight: 600 }}>Reservation Request Processed Successfully!</span>
        </div>

        <div className="ticket-container">
          <div className="ticket-header">
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                ELECTRONIC RESERVATION SLIP (ERS)
              </span>
              <div className="ticket-pnr">{bookingSuccess.pnr}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`status-chip ${
                bookingSuccess.status === 'CONFIRMED' ? 'status-confirmed' :
                bookingSuccess.status === 'RAC' ? 'status-rac' : 'status-waitlist'
              }`}>
                {bookingSuccess.status} {bookingSuccess.queuePosition ? `#${bookingSuccess.queuePosition}` : ''}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '18px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--railway-navy)' }}>
                {train.trainNumber} - {train.trainName}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-main)', marginTop: '3px' }}>
                {train.sourceStation} ({train.departureTime}) ➔ {train.destinationStation} ({train.arrivalTime})
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Date of Journey</div>
              <div style={{ fontSize: '14px', fontWeight: 700 }}>{journeyDate}</div>
            </div>
          </div>

          {/* Passenger Table */}
          <div className="table-responsive" style={{ marginBottom: '18px' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Passenger Name</th>
                  <th>Age / Gender</th>
                  <th>Booking Status & Berth</th>
                </tr>
              </thead>
              <tbody>
                {bookingSuccess.passengers?.map((p, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.age} Yrs / {p.gender}</td>
                    <td style={{ fontWeight: 700, color: 'var(--railway-navy)' }}>
                      {p.seatNumber || bookingSuccess.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Payment info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
            <div>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total Amount Paid: </span>
              <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--primary-red)' }}>
                ₹{(train.fare * (bookingSuccess.passengers?.length || 1)).toFixed(2)}
              </span>
              <span style={{ marginLeft: '10px', fontSize: '12px', color: '#15803d', fontWeight: 600 }}>
                • SUCCESS
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => window.print()} className="btn btn-secondary btn-sm">
                Print Ticket
              </button>
              <button onClick={() => navigate('/my-bookings')} className="btn btn-primary btn-sm">
                <Ticket size={14} /> View in My Bookings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalFare = train.fare * passengers.length;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '16px' }}>
        <ArrowLeft size={14} /> Back to Search
      </button>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Train Info Banner */}
      <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid var(--primary-red)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="train-number">{train.trainNumber}</span>
              <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--railway-navy)' }}>
                {train.trainName}
              </span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {train.sourceStation} ({train.departureTime}) ➔ {train.destinationStation} ({train.arrivalTime})
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Current Status</div>
            <div>
              {train.availableSeats > 0 ? (
                <span className="status-chip status-available">AVAILABLE - {train.availableSeats}</span>
              ) : (
                <span className="status-chip status-rac">RAC / WL QUEUE</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reservation Form */}
      <form onSubmit={handleBookingSubmit}>
        {/* Journey Date Selection */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">1. Journey Details</h3>
          </div>
          <div style={{ maxWidth: '250px' }}>
            <label className="form-label">Date of Journey</label>
            <input
              type="date"
              required
              className="form-control"
              value={journeyDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setJourneyDate(e.target.value)}
            />
          </div>
        </div>

        {/* Passenger Information */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">2. Passenger Details</h3>
            <button type="button" onClick={addPassenger} className="btn btn-secondary btn-sm">
              <UserPlus size={14} /> Add Passenger
            </button>
          </div>

          {passengers.map((p, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr auto',
                gap: '12px',
                alignItems: 'flex-end',
                padding: '12px 0',
                borderBottom: idx < passengers.length - 1 ? '1px solid var(--border-light)' : 'none'
              }}
            >
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Passenger {idx + 1} Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full Name as per ID"
                  className="form-control"
                  value={p.name}
                  onChange={(e) => handlePassengerChange(idx, 'name', e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Age</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  className="form-control"
                  value={p.age}
                  onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Gender</label>
                <select
                  className="form-control"
                  value={p.gender}
                  onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => removePassenger(idx)}
                  className="btn btn-secondary btn-sm"
                  title="Remove Passenger"
                  style={{ color: '#dc2626', height: '38px', padding: '0 10px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Fare Summary & Payment */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">3. Fare & Payment Confirmation</h3>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
            <span>Ticket Fare (₹{train.fare?.toFixed(2)} × {passengers.length} Passenger{passengers.length > 1 ? 's' : ''}):</span>
            <span style={{ fontWeight: 600 }}>₹{totalFare.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', fontSize: '14px', color: 'var(--text-muted)' }}>
            <span>Reservation & Service Charge:</span>
            <span style={{ fontWeight: 600 }}>₹0.00 (Waived)</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '2px solid var(--border-color)',
              paddingTop: '12px',
              marginBottom: '20px'
            }}
          >
            <span style={{ fontSize: '16px', fontWeight: 700 }}>Total Payable Amount:</span>
            <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary-red)' }}>₹{totalFare.toFixed(2)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '10px 28px', fontSize: '15px' }}>
              <ShieldCheck size={18} /> {submitting ? 'Confirming Reservation...' : 'Pay & Book Ticket'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
