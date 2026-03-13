/**
 * Payday — Google Apps Script Web App
 *
 * Deploy as: Execute as "Me", Who has access "Anyone"
 *
 * Sheet names expected:
 *   - "Sessions"  (columns: Client Name, Date, Funding Source, Full Rate, My Take (60%), Session Type, Week Number, Notes)
 *   - "Clients"   (columns: ID, Name, Funding Source, Session Rate)
 *
 * Row 1 of each sheet is the header row.
 */

var SESSIONS_SHEET = 'Sessions';
var CLIENTS_SHEET = 'Clients';

var SESSION_HEADERS = [
  'Client Name',
  'Date',
  'Funding Source',
  'Full Rate',
  'My Take (60%)',
  'Session Type',
  'Week Number',
  'Notes'
];

var CLIENT_HEADERS = [
  'ID',
  'Name',
  'Funding Source',
  'Session Rate'
];

// ─────────────────────────────────────────────
// Entry Point
// ─────────────────────────────────────────────

function doGet(e) {
  var action = e.parameter.action;
  var result;

  try {
    if (action === 'getSessions') {
      result = getSessions();
    } else if (action === 'getClients') {
      result = getClients();
    } else if (action === 'addSession') {
      result = addSession(JSON.parse(decodeURIComponent(e.parameter.data)));
    } else if (action === 'addClient') {
      result = addClient(JSON.parse(decodeURIComponent(e.parameter.data)));
    } else if (action === 'deleteClient') {
      result = deleteClient(e.parameter.id);
    } else {
      result = { error: 'Unknown action: ' + action };
    }
  } catch (err) {
    result = { error: err.toString() };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─────────────────────────────────────────────
// Helper: get or create a sheet with headers
// ─────────────────────────────────────────────

function getOrCreateSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

// ─────────────────────────────────────────────
// Helper: convert sheet rows to array of objects
// ─────────────────────────────────────────────

function sheetToObjects(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  var headers = data[0];
  var rows = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    // Skip entirely empty rows
    if (row.every(function(cell) { return cell === '' || cell === null || cell === undefined; })) {
      continue;
    }
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var key = headers[j];
      var val = row[j];
      // Normalize header names to camelCase for the JS client
      var camelKey = headerToCamelCase(key);
      obj[camelKey] = val !== undefined && val !== null ? String(val) : '';
    }
    rows.push(obj);
  }
  return rows;
}

// Convert sheet header like "Client Name" → "clientName", "My Take (60%)" → "myTake"
function headerToCamelCase(header) {
  var map = {
    'Client Name': 'clientName',
    'Date': 'date',
    'Funding Source': 'fundingSource',
    'Full Rate': 'fullRate',
    'My Take (60%)': 'myTake',
    'Session Type': 'sessionType',
    'Week Number': 'weekNumber',
    'Notes': 'notes',
    'ID': 'id',
    'Name': 'name',
    'Session Rate': 'sessionRate'
  };
  return map[header] || header;
}

// ─────────────────────────────────────────────
// getSessions
// ─────────────────────────────────────────────

function getSessions() {
  var sheet = getOrCreateSheet(SESSIONS_SHEET, SESSION_HEADERS);
  return sheetToObjects(sheet);
}

// ─────────────────────────────────────────────
// getClients
// ─────────────────────────────────────────────

function getClients() {
  var sheet = getOrCreateSheet(CLIENTS_SHEET, CLIENT_HEADERS);
  return sheetToObjects(sheet);
}

// ─────────────────────────────────────────────
// addSession
// ─────────────────────────────────────────────

function addSession(data) {
  var sheet = getOrCreateSheet(SESSIONS_SHEET, SESSION_HEADERS);
  var row = [
    data.clientName   || '',
    data.date         || '',
    data.fundingSource || '',
    data.fullRate     || 0,
    data.myTake       || 0,
    data.sessionType  || '',
    data.weekNumber   || '',
    data.notes        || ''
  ];
  sheet.appendRow(row);
  return { success: true };
}

// ─────────────────────────────────────────────
// addClient
// ─────────────────────────────────────────────

function addClient(data) {
  var sheet = getOrCreateSheet(CLIENTS_SHEET, CLIENT_HEADERS);
  // Generate a simple ID if not provided
  var id = data.id || ('client_' + new Date().getTime());
  var row = [
    id,
    data.name         || '',
    data.fundingSource || '',
    data.sessionRate  || 0
  ];
  sheet.appendRow(row);
  return { success: true, id: id };
}

// ─────────────────────────────────────────────
// deleteClient
// ─────────────────────────────────────────────

function deleteClient(clientId) {
  var sheet = getOrCreateSheet(CLIENTS_SHEET, CLIENT_HEADERS);
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return { success: false, error: 'Client not found' };

  // Column 0 is ID
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][0]) === String(clientId)) {
      sheet.deleteRow(i + 1); // sheet rows are 1-indexed
      return { success: true };
    }
  }
  return { success: false, error: 'Client not found: ' + clientId };
}
