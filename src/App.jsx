import React from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { DataProvider } from './context/DataContext'
import Navigation from './components/Navigation'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import LogSession from './pages/LogSession'
import WeeklyView from './pages/WeeklyView'

function RequireAuth({ children }) {
  const isAuth = localStorage.getItem('payday_auth') === 'true'
  if (!isAuth) return <Navigate to="/login" replace />
  return children
}

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Navigation />
      <main className="app-main">
        {children}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <DataProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <RequireAuth>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </RequireAuth>
              }
            />

            <Route
              path="/clients"
              element={
                <RequireAuth>
                  <AppLayout>
                    <Clients />
                  </AppLayout>
                </RequireAuth>
              }
            />

            <Route
              path="/log"
              element={
                <RequireAuth>
                  <AppLayout>
                    <LogSession />
                  </AppLayout>
                </RequireAuth>
              }
            />

            <Route
              path="/weekly"
              element={
                <RequireAuth>
                  <AppLayout>
                    <WeeklyView />
                  </AppLayout>
                </RequireAuth>
              }
            />

            {/* Catch-all → dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </DataProvider>
    </ToastProvider>
  )
}
