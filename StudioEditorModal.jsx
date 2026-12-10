import React, { useEffect, useState } from 'react';
import {
  X,
  Save,
  RotateCcw,
  Trash2,
  Download,
  Loader2,
  Upload,
  Check,
  AlertCircle,
} from 'lucide-react';

const TABS = [
  { id: 'general', label: 'Date & Hero' },
  { id: 'portraits', label: 'Portraits' },
  { id: 'story', label: 'Our Story' },
  { id: 'ceremonies', label: 'Ceremonies' },
  { id: 'venue', label: 'Venue & Map' },
  { id: 'families', label: 'Families' },
  { id: 'rsvps', label: 'Saved RSVPs' },
];

export function StudioEditorModal({
  isOpen,
  initialTab = 'general',
  config,
  onClose,
  onSaveConfig,
  onResetConfig,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'general');
  const [draft, setDraft] = useState(config);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [rsvps, setRsvps] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingRsvps, setLoadingRsvps] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(structuredClone(config));
      setActiveTab(initialTab || 'general');
      setStatusMsg('');
      setErrorMsg('');
    }
  }, [isOpen, initialTab, config]);

  const fetchRsvps = async () => {
    setLoadingRsvps(true);
    try {
      const res = await fetch('/api/rsvps');
      const data = await res.json();
      if (data?.success) {
        setRsvps(data.rsvps || []);
        setStats(data.stats || null);
      }
    } catch {
      setErrorMsg('Backend server unavailable — could not load RSVP records.');
    } finally {
      setLoadingRsvps(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'rsvps') {
      fetchRsvps();
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await onSaveConfig(draft);
      setStatusMsg('Wedding details saved successfully!');
    } catch (err) {
      setErrorMsg(err.message || 'Could not save to server.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await onResetConfig();
      setStatusMsg('Reset back to clean default placeholders.');
    } catch (err) {
      setErrorMsg(err.message || 'Could not reset configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageFile = (side, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({
        ...prev,
        portraits: {
          ...prev.portraits,
          [side]: {
            ...prev.portraits[side],
            imageUrl: String(reader.result || ''),
            badge: 'Custom Uploaded Photo',
            isPlaceholder: false,
          },
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteRsvp = async (id) => {
    try {
      const res = await fetch(`/api/rsvps/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data?.success) {
        setRsvps((prev) => prev.filter((item) => item.id !== id));
        setStats(data.stats);
      }
    } catch {
      setErrorMsg('Unable to delete RSVP entry.');
    }
  };

  const exportCsv = () => {
    const header = ['Guest Name', 'Mobile Number', 'Attendance', 'Guests', 'Message', 'Submitted At'];
    const rows = rsvps.map((r) => [
      r.guestName,
      r.mobileNumber,
      r.attendance,
      r.numberOfGuests,
      (r.message || '').replace(/"/g, '""'),
      r.createdAt,
    ]);
    const csv = [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c ?? '')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'soham-shreya-rsvps.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(940px, 96vw)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '22px',
          background: '#FCF9F2',
          border: '1.5px solid #D4AF37',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.72)',
          overflow: 'hidden',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #5A0F24, #2B0510)',
            color: '#F6E7C1',
            padding: '1rem 1.4rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(212, 175, 55, 0.45)',
          }}
        >
          <div>
            <div className="font-display" style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '0.1em' }}>
              COUPLE&apos;S STUDIO &amp; RSVP MANAGER
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.82 }}>
              Customize wedding placeholders, upload real portraits, and inspect guest RSVPs
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio editor"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: '1px solid rgba(243, 223, 172, 0.45)',
              background: 'rgba(255,255,255,0.08)',
              color: '#F6E7C1',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            padding: '0.7rem 1rem',
            background: '#F4ECDD',
            borderBottom: '1px solid rgba(212, 175, 55, 0.35)',
            overflowX: 'auto',
          }}
        >
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                style={{
                  padding: '0.48rem 0.9rem',
                  borderRadius: '999px',
                  border: active ? '1px solid #B68A28' : '1px solid transparent',
                  background: active ? '#5A0F24' : 'transparent',
                  color: active ? '#F6E7C1' : '#5A0F24',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '1.3rem 1.4rem', overflowY: 'auto', flex: 1 }}>
          {statusMsg && (
            <div style={alertBoxStyle('#1E6E46', 'rgba(30, 110, 70, 0.1)')}>
              <Check size={16} />
              <span>{statusMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div style={alertBoxStyle('#8E1B2B', 'rgba(180, 42, 42, 0.1)')}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'general' && (
            <div style={stackStyle}>
              <Field
                label="Groom Name"
                value={draft.couple.groomName}
                onChange={(v) => setDraft({ ...draft, couple: { ...draft.couple, groomName: v } })}
              />
              <Field
                label="Bride Name"
                value={draft.couple.brideName}
                onChange={(v) => setDraft({ ...draft, couple: { ...draft.couple, brideName: v } })}
              />
              <Field
                label="Wedding Date & Time (ISO format for Live Countdown)"
                type="datetime-local"
                value={toDatetimeLocal(draft.couple.weddingDateISO)}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    couple: {
                      ...draft.couple,
                      weddingDateISO: new Date(v).toISOString(),
                      isDateConfirmed: true,
                    },
                  })
                }
              />
              <Field
                label="Displayed Wedding Date Label"
                value={draft.couple.weddingDateLabel}
                onChange={(v) => setDraft({ ...draft, couple: { ...draft.couple, weddingDateLabel: v } })}
              />
              <Field
                label="Hero Subtitle"
                value={draft.couple.heroSubtext}
                onChange={(v) => setDraft({ ...draft, couple: { ...draft.couple, heroSubtext: v } })}
              />
              <Field
                label="Custom Wedding Music URL (optional MP3 — leave blank for built-in Raga music)"
                value={draft.music?.customAudioUrl || ''}
                onChange={(v) => setDraft({ ...draft, music: { ...draft.music, customAudioUrl: v } })}
              />
            </div>
          )}

          {activeTab === 'portraits' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.2rem' }}>
              {['groom', 'bride'].map((side) => {
                const p = draft.portraits[side];
                return (
                  <div key={side} style={panelBoxStyle}>
                    <h4 style={{ margin: '0 0 0.8rem', color: '#4A091B' }}>{p.title} ({p.name})</h4>
                    <Field
                      label="Subtitle / Parent Note"
                      value={p.subtitle}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          portraits: { ...draft.portraits, [side]: { ...p, subtitle: v } },
                        })
                      }
                    />
                    <Field
                      label="Photo URL (or upload below)"
                      value={p.imageUrl}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          portraits: {
                            ...draft.portraits,
                            [side]: { ...p, imageUrl: v, badge: v ? 'Custom Portrait' : 'Editable Portrait Slot' },
                          },
                        })
                      }
                    />
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        marginTop: '0.4rem',
                        padding: '0.5rem 0.9rem',
                        borderRadius: '10px',
                        border: '1px solid #C6972C',
                        background: '#FFFDF8',
                        color: '#5A0F24',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Upload size={14} />
                      <span>Upload Photo from Device</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleImageFile(side, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'story' && (
            <div style={stackStyle}>
              {draft.story.milestones.map((m, idx) => (
                <div key={m.id || idx} style={panelBoxStyle}>
                  <Field
                    label={`Milestone ${idx + 1} Era / Date`}
                    value={m.era}
                    onChange={(v) => {
                      const next = [...draft.story.milestones];
                      next[idx] = { ...m, era: v };
                      setDraft({ ...draft, story: { ...draft.story, milestones: next } });
                    }}
                  />
                  <Field
                    label="Title"
                    value={m.title}
                    onChange={(v) => {
                      const next = [...draft.story.milestones];
                      next[idx] = { ...m, title: v };
                      setDraft({ ...draft, story: { ...draft.story, milestones: next } });
                    }}
                  />
                  <Field
                    label="Story Description"
                    multiline
                    value={m.description}
                    onChange={(v) => {
                      const next = [...draft.story.milestones];
                      next[idx] = { ...m, description: v };
                      setDraft({ ...draft, story: { ...draft.story, milestones: next } });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'ceremonies' && (
            <div style={stackStyle}>
              {draft.ceremonies.map((c, idx) => (
                <div key={c.id || idx} style={panelBoxStyle}>
                  <h4 style={{ margin: '0 0 0.7rem', color: '#4A091B' }}>{c.name}</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.7rem' }}>
                    <Field
                      label="Event Name"
                      value={c.name}
                      onChange={(v) => updateCeremony(draft, setDraft, idx, 'name', v)}
                    />
                    <Field
                      label="Date"
                      value={c.date}
                      onChange={(v) => updateCeremony(draft, setDraft, idx, 'date', v)}
                    />
                    <Field
                      label="Time"
                      value={c.time}
                      onChange={(v) => updateCeremony(draft, setDraft, idx, 'time', v)}
                    />
                    <Field
                      label="Venue"
                      value={c.venue}
                      onChange={(v) => updateCeremony(draft, setDraft, idx, 'venue', v)}
                    />
                  </div>
                  <Field
                    label="Description"
                    multiline
                    value={c.description}
                    onChange={(v) => updateCeremony(draft, setDraft, idx, 'description', v)}
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'venue' && (
            <div style={stackStyle}>
              <Field
                label="Wedding Venue Name"
                value={draft.venue.venueName}
                onChange={(v) => setDraft({ ...draft, venue: { ...draft.venue, venueName: v } })}
              />
              <Field
                label="Full Venue Address"
                multiline
                value={draft.venue.fullAddress}
                onChange={(v) => setDraft({ ...draft, venue: { ...draft.venue, fullAddress: v } })}
              />
              <Field
                label="Landmark / Arrival Note"
                value={draft.venue.landmark || ''}
                onChange={(v) => setDraft({ ...draft, venue: { ...draft.venue, landmark: v } })}
              />
              <Field
                label="Google Maps Search Query (Enter exact place/address to activate live Map & Directions)"
                value={draft.venue.mapQuery || ''}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    venue: { ...draft.venue, mapQuery: v, isConfirmed: Boolean(v.trim()) },
                  })
                }
              />
            </div>
          )}

          {activeTab === 'families' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.2rem' }}>
              {['groomFamily', 'brideFamily'].map((fk) => {
                const fam = draft.families[fk];
                return (
                  <div key={fk} style={panelBoxStyle}>
                    <h4 style={{ margin: '0 0 0.7rem', color: '#4A091B' }}>{fam.heading}</h4>
                    <Field
                      label="Father's Name"
                      value={fam.fatherName}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          families: { ...draft.families, [fk]: { ...fam, fatherName: v } },
                        })
                      }
                    />
                    <Field
                      label="Mother's Name"
                      value={fam.motherName}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          families: { ...draft.families, [fk]: { ...fam, motherName: v } },
                        })
                      }
                    />
                    <Field
                      label="Family Members (one per line)"
                      multiline
                      value={(fam.members || []).join('\n')}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          families: {
                            ...draft.families,
                            [fk]: { ...fam, members: v.split('\n').map((s) => s.trim()).filter(Boolean) },
                          },
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'rsvps' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ fontSize: '0.9rem', color: '#4A091B', fontWeight: 600 }}>
                  {stats
                    ? `Total: ${stats.totalResponses} | Attending: ${stats.attendingCount} (${stats.totalGuestsAttending} guests) | Declined: ${stats.declinedCount}`
                    : 'Saved Guest Responses'}
                </div>
                {rsvps.length > 0 && (
                  <button type="button" onClick={exportCsv} className="btn-royal-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.75rem' }}>
                    <Download size={14} />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              {loadingRsvps ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#68444E' }}>
                  <Loader2 size={22} className="spin-icon" /> Loading RSVPs...
                </div>
              ) : rsvps.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#68444E', border: '1px dashed rgba(182,138,40,0.45)', borderRadius: '14px' }}>
                  No RSVP submissions recorded yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {rsvps.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: '0.85rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid rgba(212, 175, 55, 0.35)',
                        background: '#FFFFFF',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: '#4A091B' }}>
                          {r.guestName}{' '}
                          <span
                            style={{
                              fontSize: '0.72rem',
                              padding: '0.15rem 0.55rem',
                              borderRadius: '999px',
                              marginLeft: '0.4rem',
                              background: r.attendance === 'accept' ? 'rgba(30, 110, 70, 0.14)' : 'rgba(142, 27, 43, 0.12)',
                              color: r.attendance === 'accept' ? '#1E6E46' : '#8E1B2B',
                            }}
                          >
                            {r.attendance === 'accept'
                              ? `Accepting (${r.numberOfGuests} guests)`
                              : 'Declined'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#68444E', marginTop: '0.2rem' }}>
                          Mobile: {r.mobileNumber} • {new Date(r.createdAt).toLocaleString()}
                        </div>
                        {r.message && (
                          <div style={{ fontSize: '0.85rem', color: '#2A1017', marginTop: '0.35rem', fontStyle: 'italic' }}>
                            “{r.message}”
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRsvp(r.id)}
                        aria-label={`Delete RSVP from ${r.guestName}`}
                        style={{
                          background: 'rgba(142, 27, 43, 0.08)',
                          border: '1px solid rgba(142, 27, 43, 0.25)',
                          color: '#8E1B2B',
                          borderRadius: '8px',
                          padding: '0.45rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {activeTab !== 'rsvps' && (
          <div
            style={{
              padding: '0.95rem 1.4rem',
              background: '#F4ECDD',
              borderTop: '1px solid rgba(212, 175, 55, 0.35)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="btn-royal-outline"
              style={{ padding: '0.62rem 1.1rem', fontSize: '0.76rem' }}
            >
              <RotateCcw size={14} />
              <span>Reset Placeholders</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-royal-gold"
              style={{ padding: '0.68rem 1.45rem', fontSize: '0.78rem' }}
            >
              {saving ? <Loader2 size={15} className="spin-icon" /> : <Save size={15} />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function updateCeremony(draft, setDraft, idx, field, value) {
  const next = [...draft.ceremonies];
  next[idx] = { ...next[idx], [field]: value };
  setDraft({ ...draft, ceremonies: next });
}

function toDatetimeLocal(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return '';
  }
}

function Field({ label, value, onChange, multiline = false, type = 'text' }) {
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <label
        style={{
          display: 'block',
          fontSize: '0.73rem',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#5A0F24',
          marginBottom: '0.28rem',
        }}
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={studioInputStyle}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={studioInputStyle}
        />
      )}
    </div>
  );
}

const studioInputStyle = {
  width: '100%',
  padding: '0.58rem 0.78rem',
  borderRadius: '10px',
  border: '1px solid rgba(182, 138, 40, 0.45)',
  background: '#FFFFFF',
  color: '#2A1017',
  fontSize: '0.88rem',
  fontFamily: 'inherit',
};

const stackStyle = { display: 'flex', flexDirection: 'column', gap: '0.55rem' };
const panelBoxStyle = {
  padding: '1rem',
  borderRadius: '14px',
  background: '#FFFFFF',
  border: '1px solid rgba(212, 175, 55, 0.32)',
};

function alertBoxStyle(color, bg) {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.7rem 0.9rem',
    borderRadius: '10px',
    marginBottom: '0.9rem',
    background: bg,
    color,
    border: `1px solid ${color}`,
    fontSize: '0.84rem',
  };
}
