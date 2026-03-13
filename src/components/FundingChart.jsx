import React, { useEffect, useRef, useState } from 'react'
import { formatCurrency } from '../utils/calculations'

const BAR_COLORS = [
  '#F59E0B', // amber
  '#6EE7B7', // mint
  '#FDBA74', // peach
  '#818CF8', // indigo
  '#34D399', // emerald
  '#F472B6', // pink
  '#60A5FA', // blue
  '#A78BFA', // violet
]

export default function FundingChart({ data = [] }) {
  const [animated, setAnimated] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    // Trigger animation after mount
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimated(true))
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        No session data yet
      </div>
    )
  }

  const maxCount = Math.max(...data.map(d => d.count), 1)

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {data.map((item, i) => {
        const color = BAR_COLORS[i % BAR_COLORS.length]
        const pct = (item.count / maxCount) * 100
        return (
          <div key={item.source}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 5,
              gap: 8,
            }}>
              <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text)' }}>
                {item.source}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-light)',
                  background: 'var(--bg)',
                  padding: '2px 8px',
                  borderRadius: 50,
                  border: '1px solid var(--border)',
                }}>
                  {item.count} {item.count === 1 ? 'session' : 'sessions'}
                </span>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#059669' }}>
                  {formatCurrency(item.totalTake)}
                </span>
              </div>
            </div>
            <div style={{
              height: 10,
              background: 'var(--border)',
              borderRadius: 50,
              overflow: 'hidden',
            }}>
              <div
                style={{
                  height: '100%',
                  width: animated ? `${pct}%` : '0%',
                  background: color,
                  borderRadius: 50,
                  transition: `width 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.08}s`,
                  boxShadow: `0 2px 6px ${color}55`,
                }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
