import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

// SVG Icons
function HomeIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  )
}

function PlusIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  )
}

function PeopleIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  )
}

function CalendarIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  )
}

function LogoutIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  )
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: HomeIcon, exact: true },
  { to: '/log', label: 'Log Session', Icon: PlusIcon },
  { to: '/clients', label: 'Clients', Icon: PeopleIcon },
  { to: '/weekly', label: 'Weekly', Icon: CalendarIcon },
]

export default function Navigation() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('payday_auth')
    navigate('/login')
  }

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="nav-sidebar no-print" style={sidebarStyle}>
        {/* Logo */}
        <div style={logoStyle}>
          <span style={{ fontSize: '1.5rem' }}>💛</span>
          <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text)' }}>Payday</span>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV_ITEMS.map(({ to, label, Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              style={({ isActive }) => navItemStyle(isActive)}
            >
              {({ isActive }) => (
                <>
                  <span style={{ opacity: isActive ? 1 : 0.6 }}>
                    <Icon size={20} />
                  </span>
                  <span>{label}</span>
                  {isActive && (
                    <span style={{
                      marginLeft: 'auto',
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'var(--primary)',
                    }} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <button onClick={handleLogout} style={logoutBtnStyle}>
          <LogoutIcon />
          <span>Sign Out</span>
        </button>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="nav-bottom no-print" style={bottomNavStyle}>
        {NAV_ITEMS.map(({ to, label, Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            style={{ textDecoration: 'none', flex: 1 }}
          >
            {({ isActive }) => (
              <div style={bottomItemStyle(isActive)}>
                <div style={{
                  color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                  transition: 'color 0.2s ease, transform 0.2s ease',
                  transform: isActive ? 'translateY(-2px)' : 'none',
                }}>
                  <Icon size={22} />
                </div>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                  marginTop: 2,
                }}>
                  {label}
                </span>
                {isActive && (
                  <span style={{
                    position: 'absolute',
                    top: 6,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 28,
                    height: 3,
                    background: 'linear-gradient(90deg, var(--primary), var(--primary-dark))',
                    borderRadius: '0 0 3px 3px',
                  }} />
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

// ── Styles ──

const sidebarStyle = {
  display: 'none',
  position: 'fixed',
  top: 0,
  left: 0,
  height: '100vh',
  width: 'var(--sidebar-width)',
  background: 'var(--surface)',
  borderRight: '1px solid var(--border)',
  padding: '24px 16px',
  flexDirection: 'column',
  gap: 8,
  boxShadow: '2px 0 12px var(--shadow)',
  zIndex: 100,
  // show on desktop via media query override in CSS
}

// Inject desktop override via a style tag trick (avoids media query in JS)
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = `
    @media (min-width: 768px) {
      .nav-sidebar { display: flex !important; }
      .nav-bottom { display: none !important; }
    }
    @media (max-width: 767px) {
      .nav-sidebar { display: none !important; }
      .nav-bottom { display: flex !important; }
    }
  `
  if (!document.getElementById('nav-media-styles')) {
    style.id = 'nav-media-styles'
    document.head.appendChild(style)
  }
}

const logoStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '4px 12px 20px',
  borderBottom: '1px solid var(--border)',
  marginBottom: 8,
}

function navItemStyle(isActive) {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    borderRadius: 12,
    fontWeight: isActive ? 700 : 600,
    fontSize: '0.92rem',
    color: isActive ? 'var(--primary-dark)' : 'var(--text)',
    background: isActive ? 'var(--primary-light)' : 'transparent',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  }
}

const logoutBtnStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '10px 14px',
  borderRadius: 12,
  fontWeight: 600,
  fontSize: '0.88rem',
  color: 'var(--text-muted)',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  width: '100%',
  transition: 'all 0.2s ease',
  marginTop: 'auto',
}

const bottomNavStyle = {
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  height: 'var(--nav-height)',
  background: 'var(--surface)',
  borderTop: '1px solid var(--border)',
  display: 'flex',
  alignItems: 'stretch',
  justifyContent: 'space-around',
  zIndex: 100,
  boxShadow: '0 -4px 16px var(--shadow)',
}

function bottomItemStyle(isActive) {
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 4px',
    position: 'relative',
    background: isActive ? 'var(--primary-light)' : 'transparent',
    borderRadius: 8,
    margin: '6px 4px',
    transition: 'background 0.2s ease',
  }
}
