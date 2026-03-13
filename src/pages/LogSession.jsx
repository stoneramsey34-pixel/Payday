import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useToast } from '../components/Toast'
import Confetti from '../components/Confetti'
import { calcMyTake, formatCurrency } from '../utils/calculations'

const SESSION_TYPES = ['Individual', 'Couples', 'Family', 'Group', 'Intake']

const FUNDING_BADGE_MAP = {
  'Insurance': 'badge-blue',
  'Private Pay': 'badge-amber',
  'Grant': 'badge-mint',
  'IOP': 'badge-purple',
  'RSAT': 'badge-peach',
  'Veterans Grant': 'badge-amber',
  'Drug Court': 'badge-gray',
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function LogSession() {
  const { clients, addSession, loading } = useData()
  const toast = useToast()

  const [clientName, setClientName] = useState('')
  const [date, setDate] = useState(todayStr())
  const [sessionType, setSessionType] = useState('Individual')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [showConfetti, setShowConfetti] = useState(false)

  const selectedClient = clients.find(c => c.name === clientName)
  const fullRate = selectedClient ? parseFloat(selectedClient.sessionRate) : 0
  const myTake = calcMyTake(fullRate)

  // Pre-select client if only one
  useEffect(() => {
    if (clients.length === 1 && !clientName) {
      setClientName(clients[0].name)
    }
  }, [clients, clientName])

  function validate() {
    const errs = {}
    if (!clientName) errs.clientName = 'Please select a client'
    if (!date) errs.date = 'Date is required'
    if (!sessionType) errs.sessionType = 'Session type is required'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSaving(true)
    try {
      await addSession({
        clientName,
        date,
        sessionType,
        notes,
        fundingSource: selectedClient?.fundingSource || '',
        fullRate,
      })

      setShowConfetti(true)
      toast.success(`Session logged! 🎉 You earned ${formatCurrency(myTake)}`)

      // Reset form, keep client selected
      setDate(todayStr())
      setSessionType('Individual')
      setNotes('')
      setErrors({})

      setTimeout(() => setShowConfetti(false), 3500)
    } catch (err) {
      toast.error('Failed to log session. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ height: 32, width: '50%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 18, width: '35%' }} />
        </div>
        <div className="card">
          <div className="card-body">
            {[1,2,3,4].map(i => (
              <div key={i} className="skeleton" style={{ height: 50, marginBottom: 16, borderRadius: 8 }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (clients.length === 0) {
    return (
      <div>
        <div className="page-header">
          <h1>Log Session</h1>
        </div>
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No clients yet</h3>
            <p>You need to add at least one client before logging sessions.</p>
            <Link to="/clients" className="btn btn-primary" style={{ display: 'inline-flex', marginTop: 4 }}>
              Add Clients First →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {showConfetti && <Confetti count={60} />}

      <div className="page-header">
        <h1>Log Session</h1>
        <p>Record a therapy session and track your earnings.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-body">

            {/* Client selection */}
            <div className="form-group">
              <label className="form-label" htmlFor="log-client">Client *</label>
              <select
                id="log-client"
                className={`select ${errors.clientName ? 'error' : ''}`}
                value={clientName}
                onChange={e => {
                  setClientName(e.target.value)
                  setErrors(prev => ({ ...prev, clientName: undefined }))
                }}
              >
                <option value="">Select a client…</option>
                {clients.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              {errors.clientName && (
                <span style={{ color: 'var(--danger-dark)', fontSize: '0.82rem', fontWeight: 600 }}>
                  {errors.clientName}
                </span>
              )}
            </div>

            {/* Auto-filled client info */}
            {selectedClient && (
              <div
                style={{
                  background: 'var(--primary-light)',
                  borderRadius: 12,
                  padding: '14px 16px',
                  marginBottom: 16,
                  border: '1px solid rgba(245,158,11,0.25)',
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                    Funding Source
                  </div>
                  <span className={`badge ${FUNDING_BADGE_MAP[selectedClient.fundingSource] || 'badge-gray'}`}>
                    {selectedClient.fundingSource}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                    Full Rate
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>
                    {formatCurrency(fullRate)}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                    Your Take (60%)
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#059669' }}>
                    {formatCurrency(myTake)} 💰
                  </span>
                </div>
              </div>
            )}

            <div className="form-row form-row-2">
              {/* Date */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="log-date">Date *</label>
                <input
                  id="log-date"
                  type="date"
                  className={`input ${errors.date ? 'error' : ''}`}
                  value={date}
                  max={todayStr()}
                  onChange={e => {
                    setDate(e.target.value)
                    setErrors(prev => ({ ...prev, date: undefined }))
                  }}
                />
                {errors.date && (
                  <span style={{ color: 'var(--danger-dark)', fontSize: '0.82rem', fontWeight: 600 }}>
                    {errors.date}
                  </span>
                )}
              </div>

              {/* Session Type */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="log-type">Session Type *</label>
                <select
                  id="log-type"
                  className={`select ${errors.sessionType ? 'error' : ''}`}
                  value={sessionType}
                  onChange={e => {
                    setSessionType(e.target.value)
                    setErrors(prev => ({ ...prev, sessionType: undefined }))
                  }}
                >
                  {SESSION_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="log-notes">
                Notes <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea
                id="log-notes"
                className="textarea"
                placeholder="Any notes about this session…"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={saving}
          style={{ width: '100%', fontSize: '1.05rem' }}
        >
          {saving ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 18,
                height: 18,
                border: '2px solid rgba(255,255,255,0.4)',
                borderTopColor: 'white',
                borderRadius: '50%',
                animation: 'spin 0.6s linear infinite',
                display: 'inline-block',
              }} />
              Logging…
            </span>
          ) : (
            'Log Session ✓'
          )}
        </button>
      </form>
    </div>
  )
}
