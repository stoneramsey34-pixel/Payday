/**
 * Week utility functions for Payday
 * All week numbers use ISO format: "YYYY-WNN"
 */

/**
 * Get ISO week number string "YYYY-WNN" for a given date.
 */
export function getISOWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7 // treat Sunday as 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum) // Thursday of ISO week
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7)
  const year = d.getUTCFullYear()
  const weekStr = String(weekNo).padStart(2, '0')
  return `${year}-W${weekStr}`
}

/**
 * Returns the Date object for Monday of the given ISO week string "YYYY-WNN".
 */
export function getWeekStartDate(weekStr) {
  const [yearStr, weekPart] = weekStr.split('-W')
  const year = parseInt(yearStr, 10)
  const week = parseInt(weekPart, 10)

  // January 4th is always in week 1 (ISO)
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const jan4Day = jan4.getUTCDay() || 7
  const monday = new Date(jan4)
  monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (week - 1) * 7)
  return monday
}

/**
 * Returns the Date object for Sunday of the given ISO week string "YYYY-WNN".
 */
export function getWeekEndDate(weekStr) {
  const start = getWeekStartDate(weekStr)
  const end = new Date(start)
  end.setUTCDate(start.getUTCDate() + 6)
  return end
}

/**
 * Returns human-readable "Jan 6 – Jan 12, 2025" for a week string.
 */
export function formatWeekLabel(weekStr) {
  const start = getWeekStartDate(weekStr)
  const end = getWeekEndDate(weekStr)
  const opts = { month: 'short', day: 'numeric', timeZone: 'UTC' }
  const endOpts = { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
  const startLabel = start.toLocaleDateString('en-US', opts)
  const endLabel = end.toLocaleDateString('en-US', endOpts)
  return `${startLabel} – ${endLabel}`
}

/**
 * Returns the ISO week number for today.
 */
export function getCurrentWeekNumber() {
  return getISOWeekNumber(new Date())
}

/**
 * Groups an array of session objects by their weekNumber field.
 * Returns an object: { "2025-W03": [session, ...], ... }
 */
export function groupByWeek(sessions) {
  return sessions.reduce((acc, session) => {
    const key = session.weekNumber || 'unknown'
    if (!acc[key]) acc[key] = []
    acc[key].push(session)
    return acc
  }, {})
}
