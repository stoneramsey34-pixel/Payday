import React, { useEffect, useRef, useState } from 'react'

const MILESTONES = [0.25, 0.50, 0.75, 1.0]

export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  sublabel,
  color,
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  const prevPctRef = useRef(0)
  const [celebrating, setCelebrating] = useState(false)

  useEffect(() => {
    const prev = prevPctRef.current / 100
    const cur = pct / 100

    const crossed = MILESTONES.some(m => prev < m && cur >= m)
    if (crossed) {
      setCelebrating(true)
      const t = setTimeout(() => setCelebrating(false), 700)
      return () => clearTimeout(t)
    }

    prevPctRef.current = pct
  }, [pct])

  const fillStyle = color
    ? { background: color }
    : { background: 'linear-gradient(90deg, #F59E0B 0%, #D97706 100%)' }

  return (
    <div className={`progress-container ${celebrating ? 'celebration' : ''}`}>
      {label && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>{label}</span>
          <span className="progress-percent">{Math.round(pct)}%</span>
        </div>
      )}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, ...fillStyle }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
      <div className="progress-labels">
        {sublabel && <span>{sublabel}</span>}
        <span style={{ marginLeft: 'auto' }}>
          <strong style={{ color: 'var(--text)' }}>{value}</strong>
          <span style={{ color: 'var(--text-muted)' }}> / {max}</span>
        </span>
      </div>

      {/* Milestone markers */}
      <div style={{ position: 'relative', height: 0, marginTop: -6 }}>
        {MILESTONES.slice(0, -1).map(m => (
          <div
            key={m}
            style={{
              position: 'absolute',
              left: `${m * 100}%`,
              transform: 'translateX(-50%)',
              width: 2,
              height: 6,
              background: pct >= m * 100 ? 'rgba(255,255,255,0.6)' : 'var(--border)',
              borderRadius: 1,
            }}
          />
        ))}
      </div>
    </div>
  )
}
