import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function TrainCard({ train, journeyDate }) {
  const navigate = useNavigate();

  const handleBook = () => {
    navigate(`/book-ticket/${train.id}?date=${journeyDate || ''}`);
  };

  // Determine availability status
  let statusBadge = null;
  if (train.availableSeats > 0) {
    statusBadge = (
      <span className="status-chip status-available">
        <ShieldCheck size={14} /> AVAILABLE - {train.availableSeats}
      </span>
    );
  } else {
    statusBadge = (
      <span className="status-chip status-rac">
        <AlertTriangle size={14} /> RAC AVAILABLE (Cap: {train.racCapacity || 5})
      </span>
    );
  }

  return (
    <div className="train-card">
      <div className="train-card-header">
        <div className="train-title">
          <span className="train-number">{train.trainNumber}</span>
          <span className="train-name">{train.trainName}</span>
        </div>
        <div>
          {statusBadge}
        </div>
      </div>

      <div className="train-card-body">
        <div className="train-schedule">
          <div>
            <div className="station-time">{train.departureTime || '06:00'}</div>
            <div className="station-name">{train.sourceStation}</div>
          </div>

          <div className="journey-duration">
            <span>Runs Daily</span>
            <div className="duration-line"></div>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Clock size={11} /> Standard
            </span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="station-time">{train.arrivalTime || '18:00'}</div>
            <div className="station-name">{train.destinationStation}</div>
          </div>
        </div>

        <div className="availability-box">
          <div className="availability-label">Sleeper / Standard</div>
          <div className="fare-price">₹{train.fare?.toFixed(2) || '500.00'}</div>
          <div style={{ fontSize: '11px', color: '#64748b' }}>Per Passenger</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
          <button onClick={handleBook} className="btn btn-primary" style={{ width: '100%' }}>
            Book Now <ArrowRight size={16} />
          </button>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            Total Seats: {train.totalSeats} | WL Cap: {train.waitlistCapacity || 10}
          </span>
        </div>
      </div>
    </div>
  );
}
