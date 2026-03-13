/**
 * Google Apps Script Web App API module for Payday.
 * All requests use GET with URL params to avoid CORS preflight.
 */

const PLACEHOLDER = 'YOUR_SCRIPT_ID'

function getBaseUrl() {
  const url = import.meta.env.VITE_APPS_SCRIPT_URL
  if (!url || url.includes(PLACEHOLDER) || url.trim() === '') {
    return null
  }
  return url.trim()
}

async function appsScriptGet(params) {
  const base = getBaseUrl()
  if (!base) {
    console.warn(
      '[Payday] VITE_APPS_SCRIPT_URL is not configured. Running in mock mode — returning empty data.'
    )
    return null // caller handles null → mock
  }

  const url = new URL(base)
  Object.entries(params).forEach(([key, val]) => url.searchParams.set(key, val))

  const response = await fetch(url.toString(), { method: 'GET' })
  if (!response.ok) {
    throw new Error(`Apps Script request failed: ${response.status} ${response.statusText}`)
  }
  const json = await response.json()
  if (json && json.error) {
    throw new Error(`Apps Script error: ${json.error}`)
  }
  return json
}

/**
 * Fetch all sessions from the Sessions sheet.
 * @returns {Promise<Array>}
 */
export async function fetchSessions() {
  try {
    const result = await appsScriptGet({ action: 'getSessions' })
    if (result === null) return []
    return Array.isArray(result) ? result : (result.data || [])
  } catch (err) {
    console.error('[Payday] fetchSessions error:', err)
    return []
  }
}

/**
 * Fetch all clients from the Clients sheet.
 * @returns {Promise<Array>}
 */
export async function fetchClients() {
  try {
    const result = await appsScriptGet({ action: 'getClients' })
    if (result === null) return []
    return Array.isArray(result) ? result : (result.data || [])
  } catch (err) {
    console.error('[Payday] fetchClients error:', err)
    return []
  }
}

/**
 * Add a new session to the Sessions sheet.
 * @param {Object} sessionData
 * @returns {Promise<{ success: boolean }>}
 */
export async function addSession(sessionData) {
  try {
    const result = await appsScriptGet({
      action: 'addSession',
      data: encodeURIComponent(JSON.stringify(sessionData)),
    })
    if (result === null) {
      console.warn('[Payday] Mock mode: addSession called, returning mock success.')
      return { success: true }
    }
    return result
  } catch (err) {
    console.error('[Payday] addSession error:', err)
    throw err
  }
}

/**
 * Add a new client to the Clients sheet.
 * @param {Object} clientData
 * @returns {Promise<{ success: boolean }>}
 */
export async function addClient(clientData) {
  try {
    const result = await appsScriptGet({
      action: 'addClient',
      data: encodeURIComponent(JSON.stringify(clientData)),
    })
    if (result === null) {
      console.warn('[Payday] Mock mode: addClient called, returning mock success.')
      return { success: true }
    }
    return result
  } catch (err) {
    console.error('[Payday] addClient error:', err)
    throw err
  }
}

/**
 * Delete a client from the Clients sheet by ID.
 * @param {string} clientId
 * @returns {Promise<{ success: boolean }>}
 */
export async function deleteClient(clientId) {
  try {
    const result = await appsScriptGet({ action: 'deleteClient', id: clientId })
    if (result === null) {
      console.warn('[Payday] Mock mode: deleteClient called, returning mock success.')
      return { success: true }
    }
    return result
  } catch (err) {
    console.error('[Payday] deleteClient error:', err)
    throw err
  }
}
