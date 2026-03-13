import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    // Tiny artificial delay for feel
    setTimeout(() => {
      if (password === 'rock') {
        localStorage.setItem('payday_auth', 'true')
        navigate('/', { replace: true })
      } else {
        setError("Hmm, try again!")
        setShaking(true)
        setLoading(false)
        setTimeout(() => setShaking(false), 600)
      }
    }, 300)
  }

  return (
    <div style={containerStyle}>
      {/* Background decoration */}
      <div style={blobStyle1} />
      <div style={blobStyle2} />

      <div style={cardStyle}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 12, lineHeight: 1 }}>💛</div>
          <h1 style={{
            fontSize: '2.2rem',
            fontWeight: 800,
            color: 'var(--text)',
            marginBottom: 8,
            letterSpacing: '-0.02em',
          }}>
            Payday
          </h1>
          <p style={{
            color: 'var(--text-light)',
            fontSize: '1rem',
            fontWeight: 500,
          }}>
            Track your sessions. Celebrate your work.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontWeight: 600,
                fontSize: '0.875rem',
                color: 'var(--text-light)',
                marginBottom: 8,
              }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              className={`input ${shaking ? 'shake' : ''} ${error ? 'error' : ''}`}
              placeholder="Enter password"
              value={password}
              onChange={e => {
                setPassword(e.target.value)
                setError('')
              }}
              autoFocus
              autoComplete="current-password"
            />
            {error && (
              <p style={{
                color: 'var(--danger-dark)',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginTop: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                <span>✦</span> {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full"
            disabled={loading || !password}
            style={{ width: '100%', fontSize: '1rem' }}
          >
            {loading ? (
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
                Checking...
              </span>
            ) : (
              "Let's Go →"
            )}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          marginTop: 24,
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
        }}>
          Your sessions, your earnings, your celebration.
        </p>
      </div>
    </div>
  )
}

const containerStyle = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #FEF3C7 0%, #FFFBF2 40%, #FFE4C4 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  position: 'relative',
  overflow: 'hidden',
}

const cardStyle = {
  background: 'var(--surface)',
  borderRadius: 'var(--radius-lg)',
  padding: '40px 36px',
  width: '100%',
  maxWidth: 420,
  boxShadow: '0 20px 60px rgba(68, 64, 60, 0.15)',
  position: 'relative',
  zIndex: 1,
  border: '1px solid rgba(245, 158, 11, 0.15)',
}

const blobStyle1 = {
  position: 'absolute',
  top: '-10%',
  right: '-5%',
  width: 400,
  height: 400,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 70%)',
  pointerEvents: 'none',
}

const blobStyle2 = {
  position: 'absolute',
  bottom: '-10%',
  left: '-5%',
  width: 350,
  height: 350,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(110, 231, 183, 0.15) 0%, transparent 70%)',
  pointerEvents: 'none',
}
