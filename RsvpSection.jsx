import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, HeartHandshake, XCircle, Loader2, AlertTriangle, Users } from 'lucide-react';
import { MandalaBackdrop, OrnamentalDivider, FloralCorner } from './RoyalOrnaments';

export function RsvpSection({ onRsvpSaved, onOpenRsvpList, isGuestView }) {
  const [guestName, setGuestName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState(2);
  const [attendance, setAttendance] = useState('accept');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedEntry, setSavedEntry] = useState(null);
  const [backendStatus, setBackendStatus] = useState({ checked: false, online: true, stats: null });

  const checkBackend = async () => {
    try {
      const res = await fetch('/api/rsvps');
      if (!res.ok) throw new Error('Backend error');
      const data = await res.json();
      setBackendStatus({ checked: true, online: true, stats: data.stats });
    } catch {
      setBackendStatus({ checked: true, online: false, stats: null });
    }
  };

  useEffect(() => {
    checkBackend();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          mobileNumber,
          numberOfGuests: attendance === 'decline' ? 0 : numberOfGuests,
          attendance,
          message,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(
          data?.error || 'Could not save your RSVP. Ensure the backend server is running.'
        );
      }

      setSavedEntry(data.rsvp);
      setBackendStatus({ checked: true, online: true, stats: data.stats });
      if (onRsvpSaved) onRsvpSaved(data.stats);
    } catch (err) {
      setErrorMsg(
        err.message === 'Failed to fetch'
          ? 'RSVP server is currently unreachable. Please start the backend server before submitting.'
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSavedEntry(null);
    setGuestName('');
    setMobileNumber('');
    setNumberOfGuests(2);
    setAttendance('accept');
    setMessage('');
    setErrorMsg('');
  };

  return (
    <section id="rsvp" className="section-shell section-burgundy">
      <MandalaBackdrop
        opacity={0.09}
        style={{
          position: 'absolute',
          width: 620,
          height: 620,
          top: '50%',
          left: '50%',
          marginTop: -310,
          marginLeft: -310,
        }}
      />

      <div className="container-royal" style={{ maxWidth: 740 }}>
        <div className="section-header" style={{ marginBottom: '2.4rem' }}>
          <div className="section-eyebrow">✦ Kindly Respond ✦</div>
          <h2 className="section-title gold-foil-text">Will You Join Us?</h2>
          <OrnamentalDivider light />
          <p className="section-subtitle">
            Please let us know your gracious presence so our families may prepare a warm royal
            welcome for you.
          </p>

          {backendStatus.checked && backendStatus.online && backendStatus.stats && (
            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
              <span className="placeholder-pill">
                <Users size={13} />
                <span>
                  {backendStatus.stats.totalResponses} Responses Saved •{' '}
                  {backendStatus.stats.totalGuestsAttending} Confirmed Guests
                </span>
              </span>
              {!isGuestView && (
                <button
                  type="button"
                  onClick={onOpenRsvpList}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(243, 223, 172, 0.5)',
                    borderRadius: '999px',
                    color: '#F6E7C1',
                    padding: '0.26rem 0.85rem',
                    fontSize: '0.73rem',
                    cursor: 'pointer',
                  }}
                >
                  View Saved RSVPs
                </button>
              )}
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="royal-card"
          style={{
            padding: 'clamp(1.6rem, 4vw, 2.8rem)',
            color: 'var(--ink)',
          }}
        >
          <FloralCorner position="top-left" />
          <FloralCorner position="top-right" />
          <FloralCorner position="bottom-left" />
          <FloralCorner position="bottom-right" />

          {backendStatus.checked && !backendStatus.online && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                padding: '0.95rem 1.1rem',
                borderRadius: '12px',
                background: 'rgba(180, 42, 42, 0.1)',
                border: '1px solid rgba(180, 42, 42, 0.35)',
                color: '#7A1624',
                marginBottom: '1.35rem',
                fontSize: '0.88rem',
              }}
            >
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>RSVP Backend Offline:</strong> Responses are saved to the real database API
                (`POST /api/rsvp`). Start the backend server (`npm run server` or `npm start`) to
                enable live saving.
              </div>
            </div>
          )}

          {savedEntry ? (
            <div style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  margin: '0 auto 1rem',
                  borderRadius: '50%',
                  background:
                    savedEntry.attendance === 'accept'
                      ? 'linear-gradient(145deg, #6F152E, #3B0716)'
                      : 'rgba(90, 15, 36, 0.12)',
                  border: '2px solid #D4AF37',
                  color: savedEntry.attendance === 'accept' ? '#F6E7C1' : '#5A0F24',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <CheckCircle2 size={32} />
              </div>

              <h3
                className="font-serif"
                style={{
                  margin: '0 0 0.45rem',
                  fontSize: 'clamp(1.75rem, 3.6vw, 2.25rem)',
                  color: 'var(--burgundy)',
                }}
              >
                {savedEntry.attendance === 'accept'
                  ? 'With Joyful Hearts, Your RSVP Is Confirmed!'
                  : 'Thank You For Your Gracious Response'}
              </h3>

              <p style={{ margin: '0 auto 1.35rem', maxWidth: 460, color: 'var(--ink-muted)' }}>
                {savedEntry.attendance === 'accept'
                  ? `We look forward to celebrating with ${savedEntry.guestName} (${savedEntry.numberOfGuests} ${
                      savedEntry.numberOfGuests === 1 ? 'guest' : 'guests'
                    }). Your response has been safely stored.`
                  : `Thank you, ${savedEntry.guestName}. We will miss your presence, and your warm response has been recorded.`}
              </p>

              <div
                style={{
                  display: 'inline-block',
                  padding: '0.55rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(212, 175, 55, 0.14)',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  fontSize: '0.78rem',
                  color: 'var(--burgundy)',
                  marginBottom: '1.4rem',
                }}
              >
                Reference ID: <strong>{savedEntry.id.slice(0, 8).toUpperCase()}</strong>
              </div>

              <div>
                <button type="button" onClick={resetForm} className="btn-royal-outline">
                  Submit Another Response
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
              {/* Attendance Choice Buttons */}
              <div>
                <label style={fieldLabelStyle}>Attendance Confirmation *</label>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '0.85rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setAttendance('accept')}
                    aria-pressed={attendance === 'accept'}
                    style={choiceBtnStyle(attendance === 'accept', 'accept')}
                  >
                    <HeartHandshake size={18} />
                    <span>Joyfully Accept</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAttendance('decline')}
                    aria-pressed={attendance === 'decline'}
                    style={choiceBtnStyle(attendance === 'decline', 'decline')}
                  >
                    <XCircle size={18} />
                    <span>Regretfully Decline</span>
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '1rem',
                }}
              >
                <div>
                  <label htmlFor="rsvp-name" style={fieldLabelStyle}>
                    Guest Full Name *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g., Aarav & Family"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-mobile" style={fieldLabelStyle}>
                    Mobile Number *
                  </label>
                  <input
                    id="rsvp-mobile"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g., +91 98XXXXXXXX"
                    style={inputStyle}
                  />
                </div>
              </div>

              {attendance === 'accept' && (
                <div>
                  <label htmlFor="rsvp-guests" style={fieldLabelStyle}>
                    Number of Guests *
                  </label>
                  <select
                    id="rsvp-guests"
                    value={numberOfGuests}
                    onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                    style={inputStyle}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="rsvp-message" style={fieldLabelStyle}>
                  Blessings or Optional Message
                </label>
                <textarea
                  id="rsvp-message"
                  rows={3}
                  maxLength={800}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your warm wishes, arrival note, or dietary preference..."
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 88 }}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: '10px',
                    background: 'rgba(180, 42, 42, 0.1)',
                    border: '1px solid rgba(180, 42, 42, 0.35)',
                    color: '#7A1624',
                    fontSize: '0.88rem',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-royal-gold"
                style={{ width: '100%', padding: '1rem' }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="spin-icon" />
                    <span>Saving Your RSVP...</span>
                  </>
                ) : (
                  <span>
                    {attendance === 'accept' ? 'Confirm — Joyfully Accept' : 'Send — Regretfully Decline'}
                  </span>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>

      <style>{`
        @keyframes spinIcon { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin-icon { animation: spinIcon 1s linear infinite; }
      `}</style>
    </section>
  );
}

const fieldLabelStyle = {
  display: 'block',
  marginBottom: '0.42rem',
  fontSize: '0.78rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  fontWeight: 600,
  color: 'var(--burgundy)',
};

const inputStyle = {
  width: '100%',
  padding: '0.82rem 0.95rem',
  borderRadius: '12px',
  border: '1px solid rgba(182, 138, 40, 0.45)',
  background: '#FFFFFF',
  color: '#2A1017',
  fontSize: '0.96rem',
  fontFamily: 'inherit',
  outline: 'none',
};

function choiceBtnStyle(selected, type) {
  const isAccept = type === 'accept';
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.55rem',
    padding: '0.9rem 1rem',
    borderRadius: '14px',
    cursor: 'pointer',
    fontFamily: 'Cinzel, serif',
    fontWeight: 700,
    fontSize: '0.82rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    transition: 'all 0.25s ease',
    border: selected
      ? '2px solid #D4AF37'
      : '1px solid rgba(90, 15, 36, 0.25)',
    background: selected
      ? isAccept
        ? 'linear-gradient(145deg, #6F152E, #3B0716)'
        : 'rgba(90, 15, 36, 0.12)'
      : 'rgba(255, 255, 255, 0.72)',
    color: selected ? (isAccept ? '#F6E7C1' : '#4A091B') : '#68444E',
    boxShadow: selected ? '0 10px 24px rgba(59, 7, 22, 0.2)' : 'none',
  };
}
