import React, { useState, useMemo, useRef } from 'react'
import { useData } from '../context/DataContext'
import { useToast } from '../components/Toast'
import {
  formatCurrency,
  calcWeeklyStats,
  calcFundingBreakdown,
} from '../utils/calculations'
import {
  getCurrentWeekNumber,
  groupByWeek,
  formatWeekLabel,
} from '../utils/weekUtils'

function formatDateShort(dateStr) {
  if (!dateStr) return ''
  const [y, m, d] = dateStr.split('-')
  const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d))
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function WeeklyView() {
  const { sessions, loading } = useData()
  const toast = useToast()
  const [activeModal, setActiveModal] = useState(null) // weekNumber string
  const [expandedWeeks, setExpandedWeeks] = useState({})
  const printAreaRef = useRef(null)

  const currentWeek = getCurrentWeekNumber()
  const grouped = useMemo(() => groupByWeek(sessions), [sessions])

  // Sort weeks descending
  const allWeeks = useMemo(() => {
    return Object.keys(grouped).sort((a, b) => (b > a ? 1 : -1))
  }, [grouped])

  const pastWeeks = allWeeks.filter(w => w !== currentWeek)
  const currentSessions = grouped[currentWeek] || []

  function toggleWeek(weekKey) {
    setExpandedWeeks(prev => ({ ...prev, [weekKey]: !prev[weekKey] }))
  }

  function openModal(weekKey) {
    setActiveModal(weekKey)
  }

  function closeModal() {
    setActiveModal(null)
  }

  function handlePrint() {
    window.print()
  }

  function handleCopy(weekKey) {
    const weekSessions = grouped[weekKey] || []
    const stats = calcWeeklyStats(weekSessions)
    const label = formatWeekLabel(weekKey)

    let text = `PAYDAY — WEEKLY SESSION SUMMARY\n`
    text += `Week: ${label}\n`
    text += `${'─'.repeat(60)}\n\n`

    text += `Date       | Client              | Type        | Funding         | Full Rate | Your Take\n`
    text += `${'─'.repeat(100)}\n`

    for (const s of weekSessions) {
      const dateCol = (s.date || '').padEnd(10)
      const nameCol = (s.clientName || '').substring(0, 20).padEnd(20)
      const typeCol = (s.sessionType || '').substring(0, 12).padEnd(12)
      const fundingCol = (s.fundingSource || '').substring(0, 16).padEnd(16)
      const fullRateCol = formatCurrency(s.fullRate).padStart(9)
      const myTakeCol = formatCurrency(s.myTake).padStart(9)
      text += `${dateCol} | ${nameCol} | ${typeCol} | ${fundingCol} | ${fullRateCol} | ${myTakeCol}\n`
    }

    text += `${'─'.repeat(100)}\n`
    text += `TOTALS: ${stats.sessionCount} sessions · Billed: ${formatCurrency(stats.totalBilled)} · Your Take: ${formatCurrency(stats.totalTake)}\n\n`

    // Funding breakdown
    const breakdown = calcFundingBreakdown(weekSessions)
    if (breakdown.length > 0) {
      text += `By Funding Source:\n`
      for (const item of breakdown) {
        text += `  ${item.source}: ${item.count} sessions · ${formatCurrency(item.totalTake)}\n`
      }
    }

    navigator.clipboard.writeText(text).then(() => {
      toast.success('Summary copied to clipboard!')
    }).catch(() => {
      toast.error('Copy failed — please try the Print option.')
    })
  }

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ height: 32, width: '50%', marginBottom: 8 }} />
        </div>
        {[1,2,3].map(i => (
          <div key={i} className="skeleton" style={{ height: 100, borderRadius: 16, marginBottom: 14 }} />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>Weekly View</h1>
        <p>Review, report, and celebrate each week of work.</p>
      </div>

      {/* Current Week */}
      <div className="card week-card current" style={{ marginBottom: 20 }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-light) 0%, #fff8e1 100%)',
          padding: '16px 20px',
          borderBottom: '1px solid rgba(245,158,11,0.2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                <span style={{
                  background: 'var(--primary)',
                  color: 'white',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 50,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}>Current Week</span>
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>
                {formatWeekLabel(currentWeek)}
              </h2>
            </div>
            <button
              className="btn btn-primary no-print"
              onClick={() => openModal(currentWeek)}
            >
              End Week & Report
            </button>
          </div>
        </div>

        <div style={{ padding: '16px 20px' }}>
          {currentSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No sessions logged this week yet.
            </div>
          ) : (
            <WeekSessionList sessions={currentSessions} />
          )}
        </div>
      </div>

      {/* Past Weeks */}
      {pastWeeks.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📅</div>
            <h3>No past weeks yet</h3>
            <p>Your session history will appear here as you log more sessions.</p>
          </div>
        </div>
      ) : (
        <>
          <h2 className="section-title">Past Weeks</h2>
          {pastWeeks.map(weekKey => {
            const weekSessions = grouped[weekKey] || []
            const stats = calcWeeklyStats(weekSessions)
            const isExpanded = expandedWeeks[weekKey]

            return (
              <div key={weekKey} className="card week-card" style={{ marginBottom: 12 }}>
                <button
                  className="collapsible-trigger"
                  style={{ padding: '14px 20px', width: '100%' }}
                  onClick={() => toggleWeek(weekKey)}
                >
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      {formatWeekLabel(weekKey)}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span>{stats.sessionCount} session{stats.sessionCount !== 1 ? 's' : ''}</span>
                      <span style={{ color: 'var(--primary-dark)' }}>{formatCurrency(stats.totalBilled)} billed</span>
                      <span style={{ color: '#059669', fontWeight: 700 }}>{formatCurrency(stats.totalTake)} earned</span>
                    </div>
                  </div>
                  <svg
                    className={`collapsible-icon ${isExpanded ? 'open' : ''}`}
                    width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {isExpanded && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '12px 20px' }}>
                    <WeekSessionList sessions={weekSessions} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                      <button
                        className="btn btn-ghost btn-sm no-print"
                        onClick={() => openModal(weekKey)}
                      >
                        View Summary / Print
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </>
      )}

      {/* Week Summary Modal */}
      {activeModal && (
        <WeekSummaryModal
          weekKey={activeModal}
          sessions={grouped[activeModal] || []}
          onClose={closeModal}
          onPrint={handlePrint}
          onCopy={() => handleCopy(activeModal)}
          printAreaRef={printAreaRef}
        />
      )}
    </div>
  )
}

function WeekSessionList({ sessions }) {
  const stats = calcWeeklyStats(sessions)

  return (
    <div>
      {sessions.map((s, i) => (
        <div key={i} className="session-item">
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: 'var(--primary)',
            flexShrink: 0,
            marginTop: 2,
          }} />
          <div className="session-item-info">
            <div className="session-item-name">{s.clientName}</div>
            <div className="session-item-meta">
              {formatDateShort(s.date)} · {s.sessionType}
              {s.fundingSource && ` · ${s.fundingSource}`}
            </div>
          </div>
          <div className="session-item-amount">
            <div style={{ fontWeight: 700, color: '#059669', fontSize: '0.9rem' }}>
              {formatCurrency(s.myTake)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {formatCurrency(s.fullRate)}
            </div>
          </div>
        </div>
      ))}

      {/* Totals */}
      <div style={{
        display: 'flex',
        gap: 16,
        flexWrap: 'wrap',
        padding: '12px 0 0',
        borderTop: '1px solid var(--border)',
        marginTop: 4,
      }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text)' }}>{stats.sessionCount}</strong> sessions
        </span>
        <span style={{ fontSize: '0.85rem', color: 'var(--primary-dark)', fontWeight: 700 }}>
          {formatCurrency(stats.totalBilled)} billed
        </span>
        <span style={{ fontSize: '0.85rem', color: '#059669', fontWeight: 700 }}>
          {formatCurrency(stats.totalTake)} your take
        </span>
      </div>
    </div>
  )
}

function WeekSummaryModal({ weekKey, sessions, onClose, onPrint, onCopy }) {
  const stats = calcWeeklyStats(sessions)
  const breakdown = calcFundingBreakdown(sessions)
  const label = formatWeekLabel(weekKey)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div>
            <h2 style={{ fontSize: '1.1rem' }}>Week Summary</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>{label}</p>
          </div>
          <button
            className="btn btn-ghost btn-sm btn-icon no-print"
            onClick={onClose}
            aria-label="Close"
            style={{ minWidth: 36, minHeight: 36 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* This is the print-area content */}
        <div className="modal-body print-area" style={{ paddingTop: 0 }}>
          {/* Print header (only visible when printing) */}
          <div style={{ display: 'none' }} className="print-only-header">
            <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Payday — Session Summary</h1>
            <p>{label}</p>
            <hr />
          </div>

          {/* Screen header inside print area */}
          <div style={{ padding: '20px 0 16px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 4 }}>
              Weekly Session Report
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>{label}</p>
          </div>

          {sessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
              No sessions this week.
            </div>
          ) : (
            <>
              {/* Sessions table */}
              <div style={{ overflowX: 'auto', marginTop: 16 }}>
                <table className="summary-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Client</th>
                      <th>Type</th>
                      <th>Funding</th>
                      <th style={{ textAlign: 'right' }}>Full Rate</th>
                      <th style={{ textAlign: 'right' }}>My Take</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s, i) => (
                      <tr key={i}>
                        <td style={{ whiteSpace: 'nowrap' }}>{formatDateShort(s.date)}</td>
                        <td style={{ fontWeight: 600 }}>{s.clientName}</td>
                        <td>{s.sessionType}</td>
                        <td>
                          <span style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: 'var(--text-light)',
                          }}>
                            {s.fundingSource}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', color: 'var(--primary-dark)', fontWeight: 600 }}>
                          {formatCurrency(s.fullRate)}
                        </td>
                        <td style={{ textAlign: 'right', color: '#059669', fontWeight: 700 }}>
                          {formatCurrency(s.myTake)}
                        </td>
                      </tr>
                    ))}
                    {/* Totals row */}
                    <tr className="totals-row">
                      <td colSpan={2} style={{ fontWeight: 700 }}>
                        TOTAL — {stats.sessionCount} session{stats.sessionCount !== 1 ? 's' : ''}
                      </td>
                      <td colSpan={2} />
                      <td style={{ textAlign: 'right' }}>{formatCurrency(stats.totalBilled)}</td>
                      <td style={{ textAlign: 'right', color: '#059669' }}>{formatCurrency(stats.totalTake)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Funding source breakdown */}
              {breakdown.length > 1 && (
                <div style={{ marginTop: 20 }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                    By Funding Source
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="summary-table">
                      <thead>
                        <tr>
                          <th>Funding Source</th>
                          <th style={{ textAlign: 'center' }}>Sessions</th>
                          <th style={{ textAlign: 'right' }}>My Take</th>
                        </tr>
                      </thead>
                      <tbody>
                        {breakdown.map((item, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: 600 }}>{item.source}</td>
                            <td style={{ textAlign: 'center' }}>{item.count}</td>
                            <td style={{ textAlign: 'right', color: '#059669', fontWeight: 700 }}>
                              {formatCurrency(item.totalTake)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Notes per session */}
              {sessions.some(s => s.notes) && (
                <div style={{ marginTop: 20 }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                    Session Notes
                  </h4>
                  {sessions.filter(s => s.notes).map((s, i) => (
                    <div key={i} style={{ marginBottom: 8, fontSize: '0.875rem' }}>
                      <strong>{s.clientName}</strong> ({formatDateShort(s.date)}):&nbsp;
                      <span style={{ color: 'var(--text-light)' }}>{s.notes}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="modal-footer no-print">
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-secondary" onClick={onCopy}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
            </svg>
            Copy Summary
          </button>
          <button className="btn btn-primary" onClick={onPrint}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  )
}
