import React, { useState, useMemo } from 'react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/Toast'
import { formatCurrency, calcMyTake } from '../utils/calculations'

const FUNDING_SOURCES = [
  'Insurance',
  'Private Pay',
  'Grant',
  'IOP',
  'RSAT',
  'Veterans Grant',
  'Drug Court',
]

const FUNDING_BADGE_MAP = {
  'Insurance': 'badge-blue',
  'Private Pay': 'badge-amber',
  'Grant': 'badge-mint',
  'IOP': 'badge-purple',
  'RSAT': 'badge-peach',
  'Veterans Grant': 'badge-amber',
  'Drug Court': 'badge-gray',
}

function getBadgeClass(source) {
  return FUNDING_BADGE_MAP[source] || 'badge-gray'
}

export default function Clients() {
  const { clients, addClient, deleteClient, loading } = useData()
  const toast = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', fundingSource: '', sessionRate: '' })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [deleteConfirm, setDeleteConfirm] = useState(null) // clientId
  const [search, setSearch] = useState('')

  const filteredClients = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return clients
    return clients.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.fundingSource || '').toLowerCase().includes(q)
    )
  }, [clients, search])

  function validate() {
    const errs = {}
    if (!formData.name.trim()) errs.name = 'Name is required'
    if (!formData.fundingSource) errs.fundingSource = 'Funding source is required'
    if (!formData.sessionRate || parseFloat(formData.sessionRate) <= 0) errs.sessionRate = 'Enter a valid rate'
    return errs
  }

  async function handleSave(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setSaving(true)
    try {
      await addClient({
        name: formData.name.trim(),
        fundingSource: formData.fundingSource,
        sessionRate: parseFloat(formData.sessionRate),
      })
      toast.success(`${formData.name.trim()} added! 🎉`)
      setFormData({ name: '', fundingSource: '', sessionRate: '' })
      setErrors({})
      setFormOpen(false)
    } catch (err) {
      toast.error('Failed to save client. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(clientId) {
    const client = clients.find(c => c.id === clientId)
    try {
      await deleteClient(clientId)
      toast.success(`${client?.name || 'Client'} removed`)
      setDeleteConfirm(null)
    } catch (err) {
      toast.error('Failed to delete client.')
      setDeleteConfirm(null)
    }
  }

  function handleInput(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  return (
    <div>
      <div className="page-header">
        <h1>Clients</h1>
        <p>Manage your client roster and session rates.</p>
      </div>

      {/* Add Client Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <button
          className="collapsible-trigger card-header"
          onClick={() => setFormOpen(v => !v)}
          style={{ width: '100%', padding: '16px 20px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'var(--primary-light)',
              color: 'var(--primary-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.1rem',
            }}>+</span>
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Add New Client</span>
          </div>
          <svg
            className={`collapsible-icon ${formOpen ? 'open' : ''}`}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>

        {formOpen && (
          <div className="card-body" style={{ borderTop: '1px solid var(--border)' }}>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label" htmlFor="client-name">Client Name *</label>
                <input
                  id="client-name"
                  className={`input ${errors.name ? 'error' : ''}`}
                  placeholder="e.g., Jane Smith"
                  value={formData.name}
                  onChange={e => handleInput('name', e.target.value)}
                  autoFocus
                />
                {errors.name && <span style={{ color: 'var(--danger-dark)', fontSize: '0.82rem', fontWeight: 600 }}>{errors.name}</span>}
              </div>

              <div className="form-row form-row-2">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="client-funding">Funding Source *</label>
                  <select
                    id="client-funding"
                    className={`select ${errors.fundingSource ? 'error' : ''}`}
                    value={formData.fundingSource}
                    onChange={e => handleInput('fundingSource', e.target.value)}
                  >
                    <option value="">Select source…</option>
                    {FUNDING_SOURCES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {errors.fundingSource && <span style={{ color: 'var(--danger-dark)', fontSize: '0.82rem', fontWeight: 600 }}>{errors.fundingSource}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="client-rate">Session Rate *</label>
                  <div className="input-prefix-wrapper">
                    <span className="input-prefix">$</span>
                    <input
                      id="client-rate"
                      type="number"
                      min="0"
                      step="0.01"
                      className={`input input-with-prefix ${errors.sessionRate ? 'error' : ''}`}
                      placeholder="150.00"
                      value={formData.sessionRate}
                      onChange={e => handleInput('sessionRate', e.target.value)}
                    />
                  </div>
                  {errors.sessionRate && <span style={{ color: 'var(--danger-dark)', fontSize: '0.82rem', fontWeight: 600 }}>{errors.sessionRate}</span>}
                  {formData.sessionRate && parseFloat(formData.sessionRate) > 0 && (
                    <span style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 600, marginTop: 4 }}>
                      You earn {formatCurrency(calcMyTake(formData.sessionRate))} / session
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => { setFormOpen(false); setFormData({ name: '', fundingSource: '', sessionRate: '' }); setErrors({}) }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving…' : 'Save Client ✓'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Client List */}
      {loading ? (
        <div>
          {[1,2,3].map(i => (
            <div key={i} className="skeleton" style={{ height: 80, borderRadius: 16, marginBottom: 12 }} />
          ))}
        </div>
      ) : clients.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">👋</div>
            <h3>No clients yet</h3>
            <p>Add your first client to start tracking sessions and earnings.</p>
            <button
              className="btn btn-primary"
              onClick={() => setFormOpen(true)}
            >
              Add First Client
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="search-wrapper">
            <span className="search-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </span>
            <input
              className="input search-input"
              placeholder="Search clients…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {filteredClients.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <h3>No matches</h3>
                <p>No clients match "{search}"</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredClients.map(client => (
                <ClientCard
                  key={client.id}
                  client={client}
                  onDeleteRequest={() => setDeleteConfirm(client.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.05rem' }}>Remove Client?</h3>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-light)', fontSize: '0.95rem' }}>
                This will remove <strong>{clients.find(c => c.id === deleteConfirm)?.name}</strong> from your client list. Session history is not affected.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                Remove Client
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ClientCard({ client, onDeleteRequest }) {
  const myTake = calcMyTake(client.sessionRate)

  return (
    <div className="card fade-in-up" style={{ borderRadius: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
        {/* Avatar */}
        <div style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary-light), var(--accent))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: '1rem',
          color: 'var(--primary-dark)',
          flexShrink: 0,
        }}>
          {(client.name || '?').charAt(0).toUpperCase()}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {client.name}
            <span className={`badge ${getBadgeClass(client.fundingSource)}`}>
              {client.fundingSource}
            </span>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>
            <span style={{ color: 'var(--text)' }}>{formatCurrency(client.sessionRate)}</span>
            <span style={{ color: 'var(--text-muted)' }}> / session · </span>
            <span style={{ color: '#059669', fontWeight: 700 }}>you earn {formatCurrency(myTake)}</span>
          </div>
        </div>

        <button
          className="btn btn-danger btn-sm btn-icon no-print"
          onClick={onDeleteRequest}
          aria-label={`Remove ${client.name}`}
          title="Remove client"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
