import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import ProgressBar from '../components/ProgressBar'
import FundingChart from '../components/FundingChart'
import {
  calcAllTimeStats,
  calcWeeklyStats,
  calcFundingBreakdown,
  formatCurrency,
} from '../utils/calculations'
import { getCurrentWeekNumber, groupByWeek, formatWeekLabel } from '../utils/weekUtils'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function SkeletonCard({ height = 120 }) {
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="card-body">
        <div className="skeleton" style={{ height: 18, width: '40%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height, borderRadius: 8 }} />
      </div>
    </div>
  )
}

function getMotivationalText(hours) {
  if (hours === 0) return "Let's log your first session! Every hour counts. 🌱"
  if (hours < 50) return "You're just getting started — keep going! 🚀"
  if (hours < 100) return "Building momentum — you're doing great! ✨"
  if (hours < 200) return "Over 100 hours of impact. You're making a difference! 💪"
  if (hours < 350) return "Halfway through your first milestone. Incredible work! 🌟"
  if (hours < 500) return "Almost at 500 hours — you're unstoppable! 🔥"
  if (hours < 750) return "Over 500 hours! Now aiming for 1000. Legend status! 👑"
  if (hours < 1000) return "750+ hours of healing. You are exceptional. 💛"
  return "1000+ hours! You are a true champion for your clients. 🏆"
}

export default function Dashboard() {
  const { sessions, clients, loading } = useData()
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  const currentWeek = getCurrentWeekNumber()

  const allStats = useMemo(() => calcAllTimeStats(sessions), [sessions])
  const fundingBreakdown = useMemo(() => calcFundingBreakdown(sessions), [sessions])

  const grouped = useMemo(() => groupByWeek(sessions), [sessions])
  const thisWeekSessions = grouped[currentWeek] || []
  const weekStats = useMemo(() => calcWeeklyStats(thisWeekSessions), [thisWeekSessions])

  const todaySessions = thisWeekSessions.filter(s => s.date === todayStr)

  const hoursGoal = allStats.totalHours >= 500 ? 1000 : 500
  const motivational = getMotivationalText(allStats.totalHours)

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="skeleton" style={{ height: 32, width: '70%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 18, width: '40%' }} />
        </div>
        <SkeletonCard height={100} />
        <div className="stats-grid" style={{ marginBottom: 16 }}>
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton" style={{ height: 90, borderRadius: 16 }} />
          ))}
        </div>
        <SkeletonCard height={140} />
        <SkeletonCard height={180} />
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <h1 style={{ fontSize: '1.5rem' }}>
          {getGreeting()}, here's your Payday! 🌟
        </h1>
        <p style={{ color: 'var(--text-light)' }}>{formatDate(today)}</p>
      </div>

      {/* Hours Progress Card */}
      <div className="card card-gradient-amber" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ padding: '22px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)' }}>
                {allStats.totalHours}
                <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-light)', marginLeft: 4 }}>hrs</span>
              </h2>
              <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginTop: 2 }}>
                {allStats.totalHours} of {hoursGoal} hour milestone
              </p>
            </div>
            <span style={{
              background: 'var(--primary)',
              color: 'white',
              fontWeight: 800,
              fontSize: '0.8rem',
              padding: '4px 12px',
              borderRadius: 50,
              whiteSpace: 'nowrap',
            }}>
              {hoursGoal === 1000 ? 'Next: 1000 hrs' : 'Goal: 500 hrs'}
            </span>
          </div>

          <ProgressBar
            value={allStats.totalHours}
            max={hoursGoal}
            sublabel={motivational}
          />
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{allStats.totalClients}</div>
          <div className="stat-label">Clients Seen</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{allStats.avgSessionsPerWeek}</div>
          <div className="stat-label">Avg Sessions/Wk</div>
        </div>
        <div className="stat-card">
          <div className="stat-value money">{formatCurrency(allStats.avgIncomePerWeek)}</div>
          <div className="stat-label">Avg Weekly Earn</div>
        </div>
        <div className="stat-card">
          <div className="stat-value money">{formatCurrency(allStats.totalTake)}</div>
          <div className="stat-label">All-Time Earned</div>
        </div>
      </div>

      {/* This Week */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>This Week</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {formatWeekLabel(currentWeek)}
            </p>
          </div>
          <Link to="/weekly" className="btn btn-ghost btn-sm no-print">View All →</Link>
        </div>
        <div className="card-body">
          {thisWeekSessions.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <div className="empty-state-icon">📋</div>
              <p style={{ fontSize: '0.9rem' }}>No sessions logged this week yet.</p>
              <Link to="/log" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', marginTop: 8 }}>
                Log First Session
              </Link>
            </div>
          ) : (
            <>
              {/* Week summary chips */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
                <div style={chipStyle}>
                  <span style={{ fontWeight: 800, color: 'var(--text)' }}>{weekStats.sessionCount}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>sessions</span>
                </div>
                <div style={chipStyle}>
                  <span style={{ fontWeight: 800, color: 'var(--primary-dark)' }}>{formatCurrency(weekStats.totalBilled)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>billed</span>
                </div>
                <div style={chipStyle}>
                  <span style={{ fontWeight: 800, color: '#059669' }}>{formatCurrency(weekStats.totalTake)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>your take</span>
                </div>
              </div>

              {/* Today's sessions */}
              {todaySessions.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                    Today
                  </p>
                  {todaySessions.map((s, i) => (
                    <SessionRow key={i} session={s} />
                  ))}
                </div>
              )}

              {/* Recent sessions (not today) */}
              {thisWeekSessions.filter(s => s.date !== todayStr).length > 0 && (
                <div>
                  {todaySessions.length > 0 && (
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                      Earlier this week
                    </p>
                  )}
                  {thisWeekSessions.filter(s => s.date !== todayStr).map((s, i) => (
                    <SessionRow key={i} session={s} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Funding Breakdown */}
      {fundingBreakdown.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Funding Sources</h2>
            <span className="badge badge-amber">{sessions.length} total</span>
          </div>
          <div className="card-body">
            <FundingChart data={fundingBreakdown} />
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
        <Link to="/log" className="btn btn-primary">
          <span>+</span> Log Session
        </Link>
        {clients.length === 0 && (
          <Link to="/clients" className="btn btn-ghost">
            Add Clients First
          </Link>
        )}
      </div>
    </div>
  )
}

function SessionRow({ session }) {
  return (
    <div className="session-item">
      <div style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: 'var(--primary)',
        flexShrink: 0,
        marginTop: 2,
      }} />
      <div className="session-item-info">
        <div className="session-item-name">{session.clientName}</div>
        <div className="session-item-meta">
          {session.sessionType}
          {session.fundingSource && ` · ${session.fundingSource}`}
        </div>
      </div>
      <div className="session-item-amount">
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#059669' }}>
          {formatCurrency(session.myTake)}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          of {formatCurrency(session.fullRate)}
        </div>
      </div>
    </div>
  )
}

const chipStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  background: 'var(--bg)',
  borderRadius: 12,
  padding: '8px 16px',
  border: '1px solid var(--border)',
  minWidth: 80,
}
