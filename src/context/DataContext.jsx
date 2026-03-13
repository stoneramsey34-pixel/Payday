import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  fetchSessions as apiFetchSessions,
  fetchClients as apiFetchClients,
  addSession as apiAddSession,
  addClient as apiAddClient,
  deleteClient as apiDeleteClient,
} from '../utils/sheetsApi'
import { getISOWeekNumber } from '../utils/weekUtils'
import { calcMyTake } from '../utils/calculations'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [sessions, setSessions] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [sessionData, clientData] = await Promise.all([
        apiFetchSessions(),
        apiFetchClients(),
      ])
      setSessions(sessionData)
      setClients(clientData)
    } catch (err) {
      setError(err.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const refreshSessions = useCallback(async () => {
    try {
      const data = await apiFetchSessions()
      setSessions(data)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const refreshClients = useCallback(async () => {
    try {
      const data = await apiFetchClients()
      setClients(data)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const addSession = useCallback(async (sessionData) => {
    // Build full session object
    const client = clients.find(c => c.name === sessionData.clientName)
    const fullRate = client ? parseFloat(client.sessionRate) : parseFloat(sessionData.fullRate) || 0
    const myTake = calcMyTake(fullRate)
    const weekNumber = getISOWeekNumber(new Date(sessionData.date))

    const newSession = {
      clientName: sessionData.clientName,
      date: sessionData.date,
      fundingSource: sessionData.fundingSource || (client ? client.fundingSource : ''),
      fullRate,
      myTake,
      sessionType: sessionData.sessionType,
      weekNumber,
      notes: sessionData.notes || '',
    }

    // Optimistic update
    setSessions(prev => [...prev, newSession])

    try {
      await apiAddSession(newSession)
    } catch (err) {
      // Rollback on failure
      setSessions(prev => prev.filter(s => s !== newSession))
      throw err
    }

    return newSession
  }, [clients])

  const addClient = useCallback(async (clientData) => {
    const newClient = {
      id: `client_${Date.now()}`,
      name: clientData.name,
      fundingSource: clientData.fundingSource,
      sessionRate: parseFloat(clientData.sessionRate) || 0,
    }

    // Optimistic update
    setClients(prev => [...prev, newClient])

    try {
      await apiAddClient(newClient)
    } catch (err) {
      // Rollback
      setClients(prev => prev.filter(c => c.id !== newClient.id))
      throw err
    }

    return newClient
  }, [])

  const deleteClient = useCallback(async (clientId) => {
    const removed = clients.find(c => c.id === clientId)

    // Optimistic update
    setClients(prev => prev.filter(c => c.id !== clientId))

    try {
      await apiDeleteClient(clientId)
    } catch (err) {
      // Rollback
      if (removed) setClients(prev => [...prev, removed])
      throw err
    }
  }, [clients])

  const value = {
    sessions,
    clients,
    loading,
    error,
    refreshSessions,
    refreshClients,
    addSession,
    addClient,
    deleteClient,
    reload: loadAll,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within a DataProvider')
  return ctx
}
