/**
 * Calculation utilities for Payday
 */

export const MY_RATE = 0.6

/**
 * Calculate my 60% take from the full session rate.
 */
export function calcMyTake(fullRate) {
  return Math.round(parseFloat(fullRate) * MY_RATE * 100) / 100
}

/**
 * Format a number as US currency string: "$150.00"
 */
export function formatCurrency(amount) {
  const num = parseFloat(amount) || 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num)
}

/**
 * Calculate stats for a set of sessions (e.g., a single week).
 * @param {Array} sessions
 * @returns {{ totalBilled: number, totalTake: number, sessionCount: number }}
 */
export function calcWeeklyStats(sessions) {
  const totalBilled = sessions.reduce((sum, s) => sum + (parseFloat(s.fullRate) || 0), 0)
  const totalTake = sessions.reduce((sum, s) => sum + (parseFloat(s.myTake) || 0), 0)
  return {
    totalBilled: Math.round(totalBilled * 100) / 100,
    totalTake: Math.round(totalTake * 100) / 100,
    sessionCount: sessions.length,
  }
}

/**
 * Calculate all-time statistics across all sessions.
 * @param {Array} sessions
 * @returns {{
 *   totalHours: number,
 *   totalClients: number,
 *   avgSessionsPerWeek: number,
 *   avgIncomePerWeek: number,
 *   totalBilled: number,
 *   totalTake: number
 * }}
 */
export function calcAllTimeStats(sessions) {
  if (!sessions || sessions.length === 0) {
    return {
      totalHours: 0,
      totalClients: 0,
      avgSessionsPerWeek: 0,
      avgIncomePerWeek: 0,
      totalBilled: 0,
      totalTake: 0,
    }
  }

  const totalHours = sessions.length // 1 session = 1 hour
  const totalBilled = sessions.reduce((sum, s) => sum + (parseFloat(s.fullRate) || 0), 0)
  const totalTake = sessions.reduce((sum, s) => sum + (parseFloat(s.myTake) || 0), 0)

  // Unique clients
  const clientSet = new Set(sessions.map(s => s.clientName).filter(Boolean))
  const totalClients = clientSet.size

  // Unique weeks
  const weekSet = new Set(sessions.map(s => s.weekNumber).filter(Boolean))
  const totalWeeks = weekSet.size || 1

  const avgSessionsPerWeek = Math.round((totalHours / totalWeeks) * 10) / 10
  const avgIncomePerWeek = Math.round((totalTake / totalWeeks) * 100) / 100

  return {
    totalHours,
    totalClients,
    avgSessionsPerWeek,
    avgIncomePerWeek,
    totalBilled: Math.round(totalBilled * 100) / 100,
    totalTake: Math.round(totalTake * 100) / 100,
  }
}

/**
 * Calculate session counts and total take by funding source.
 * @param {Array} sessions
 * @returns {Array<{ source: string, count: number, totalTake: number }>} sorted by count desc
 */
export function calcFundingBreakdown(sessions) {
  const map = {}
  for (const s of sessions) {
    const src = s.fundingSource || 'Unknown'
    if (!map[src]) map[src] = { source: src, count: 0, totalTake: 0 }
    map[src].count += 1
    map[src].totalTake += parseFloat(s.myTake) || 0
  }
  return Object.values(map)
    .map(item => ({ ...item, totalTake: Math.round(item.totalTake * 100) / 100 }))
    .sort((a, b) => b.count - a.count)
}
