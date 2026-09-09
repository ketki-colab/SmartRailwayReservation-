import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, Calculator, ShieldCheck, AlertTriangle, AlertCircle, Info, Train, CheckCircle } from 'lucide-react';

export default function WaitlistPrediction() {
  const [trains, setTrains] = useState([]);
  const [selectedTrainId, setSelectedTrainId] = useState('');
  const [waitlistPos, setWaitlistPos] = useState(1);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTrains();
    // Default prediction calculation for position 1
    handleCalculate(null, 1);
  }, []);

  const fetchTrains = async () => {
    try {
      const res = await axios.get('/api/trains');
      setTrains(res.data);
      if (res.data.length > 0) {
        setSelectedTrainId(res.data[0].id);
      }
    } catch (e) {
      console.error('Error fetching trains', e);
    }
  };

  const handleCalculate = async (trainIdToUse, positionToUse) => {
    const tId = trainIdToUse !== undefined ? trainIdToUse : selectedTrainId;
    const pos = positionToUse !== undefined ? positionToUse : waitlistPos;

    if (pos <= 0) {
      setError('Please enter a valid waitlist position (1 or greater)');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (tId) params.append('trainId', tId);
      params.append('position', pos);

      const res = await axios.get(`/api/bookings/predict-waitlist?${params.toString()}`);
      setPrediction(res.data);
    } catch (err) {
      setError('Failed to compute confirmation prediction.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCalculate(selectedTrainId, waitlistPos);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div className="brand-emblem" style={{ margin: '0 auto 10px', width: '44px', height: '44px', backgroundColor: '#b45309' }}>
            <TrendingUp size={24} />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--railway-navy)' }}>
            Waitlist Confirmation Probability Predictor
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Empirical probability analysis based on historical RAC and Waitlist ticket transition data
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: '12px', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Select Train (Optional)</label>
              <select
                className="form-control"
                value={selectedTrainId}
                onChange={(e) => setSelectedTrainId(e.target.value)}
              >
                <option value="">All Indian Railway Trains (Global)</option>
                {trains.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trainNumber} - {t.trainName} ({t.sourceStation} ➔ {t.destinationStation})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Waitlist Position (WL No.)</label>
              <input
                type="number"
                min="1"
                max="100"
                required
                className="form-control"
                value={waitlistPos}
                onChange={(e) => setWaitlistPos(Number(e.target.value))}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ height: '38px' }}>
              <Calculator size={16} /> {loading ? 'Calculating...' : 'Predict Chance'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {prediction && (
        <div className="card" style={{ borderLeft: `6px solid ${prediction.probability >= 70 ? '#15803d' : prediction.probability >= 40 ? '#b45309' : '#b91c1c'}` }}>
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              Confirmation Prediction for WL #{prediction.position}
            </h3>
            <span
              className={`status-chip ${
                prediction.probability >= 70 ? 'status-confirmed' :
                prediction.probability >= 40 ? 'status-rac' : 'status-waitlist'
              }`}
              style={{ fontSize: '13px', padding: '4px 10px' }}
            >
              {prediction.statusLevel}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '24px', alignItems: 'center', margin: '20px 0' }}>
            {/* Probability Circle / Box */}
            <div
              style={{
                textAlign: 'center',
                padding: '18px 10px',
                background: prediction.probability >= 70 ? '#dcfce7' : prediction.probability >= 40 ? '#fef3c7' : '#fee2e2',
                border: `2px solid ${prediction.probability >= 70 ? '#86efac' : prediction.probability >= 40 ? '#fcd34d' : '#fca5a5'}`,
                borderRadius: 'var(--radius-md)'
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                CONFIRMATION CHANCE
              </div>
              <div style={{ fontSize: '32px', fontWeight: 900, color: prediction.probability >= 70 ? '#15803d' : prediction.probability >= 40 ? '#b45309' : '#b91c1c' }}>
                {prediction.probability}%
              </div>
            </div>

            {/* Recommendation & Details */}
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--railway-navy)', marginBottom: '6px' }}>
                {prediction.recommendation}
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Based on historical promotion logs: {prediction.historicalConfirmed} out of {prediction.historicalSamples} past tickets at WL #{prediction.position} successfully received berth confirmation upon passenger cancellations.
              </p>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Info size={16} />
            <span>Note: Final confirmation depends on actual cancellations prior to railway chart preparation.</span>
          </div>
        </div>
      )}
    </div>
  );
}
