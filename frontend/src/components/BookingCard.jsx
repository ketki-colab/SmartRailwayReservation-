import React, { useState } from 'react';
import { Ticket, Calendar, Ban, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function BookingCard({ booking, onCancel }) {
  const [cancelling, setCancelling] = useState(false);

  const getStatusBadge = (status, queuePos) => {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
        return <span className="status-chip status-confirmed"><CheckCircle2 size={13} /> CNF / CONFIRMED</span>;
      case 'RAC':
        return <span className="status-chip status-rac"><Clock size={13} /> RAC {queuePos ? `#${queuePos}` : ''}</span>;
      case 'WAITLIST':
        return <span className="status-chip status-waitlist"><AlertCircle size={13} /> WL {queuePos ? `#${queuePos}` : ''}</span>;
      case 'CANCELLED':
        return <span className="status-chip status-cancelled"><Ban size={13} /> CANCELLED</span>;
      default:
        return <span className="status-chip">{status}</span>;
    }
  };

  const handleCancelClick = async () => {
    if (window.confirm(`Are you sure you want to cancel Ticket PNR ${booking.pnr}? Refund will be processed automatically.`)) {
      setCancelling(true);
      try {
        await onCancel(booking.id);
      } finally {
        setCancelling(false);
      }
    }
  };

  return (
    <div className="ticket-container" style={{ marginBottom: '20px' }}>
      <div className="ticket-header">
        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
            PNR NUMBER
          </span>
          <div className="ticket-pnr">{booking.pnr}</div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ marginBottom: '4px' }}>{getStatusBadge(booking.status, booking.queuePosition)}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Booked on: {new Date(booking.bookingDate).toLocaleDateString()}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--railway-navy)' }}>
            {booking.train?.trainNumber} - {booking.train?.trainName}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-main)', marginTop: '2px' }}>
            {booking.train?.sourceStation} ➔ {booking.train?.destinationStation}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Journey Date</div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
            <Calendar size={14} /> {booking.journeyDate}
          </div>
        </div>
      </div>

      {/* Passengers Table */}
      <div className="table-responsive" style={{ marginBottom: '16px' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Passenger Name</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Berth / Status</th>
            </tr>
          </thead>
          <tbody>
            {booking.passengers?.map((p, idx) => (
              <tr key={p.id || idx}>
                <td>{idx + 1}</td>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td>{p.age}</td>
                <td>{p.gender}</td>
                <td>
                  <span style={{ fontWeight: 700, color: 'var(--railway-navy)' }}>
                    {p.seatNumber || (booking.status === 'CONFIRMED' ? 'CNF' : booking.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer Info & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '12px' }}>
        <div>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total Fare Paid: </span>
          <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--primary-red)' }}>₹{booking.totalFare?.toFixed(2)}</span>
          <span style={{ marginLeft: '10px', fontSize: '12px', color: booking.payment?.paymentStatus === 'REFUNDED' ? '#dc2626' : '#15803d', fontWeight: 600 }}>
            • Payment: {booking.payment?.paymentStatus || 'SUCCESS'}
          </span>
        </div>

        {booking.status !== 'CANCELLED' && (
          <button onClick={handleCancelClick} disabled={cancelling} className="btn btn-danger btn-sm">
            <Ban size={14} /> {cancelling ? 'Cancelling...' : 'Cancel Ticket'}
          </button>
        )}
      </div>
    </div>
  );
}
