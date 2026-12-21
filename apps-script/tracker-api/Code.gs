/**
 * API de solo lectura del tracker comercial para el panel de Vercel.
 *
 * Puede ir pegado en el Sheet (Extensiones > Apps Script) o como proyecto aparte (clasp) de una
 * cuenta que tenga al menos permiso de lectura del Sheet: en ese caso lee el Sheet por su ID.
 * Token: propiedad del script TOKEN (crearToken) o, en un proyecto subido con clasp, la constante
 * TOKEN_LOCAL de un archivo Token.gs que NO se sube al repo.
 * Publicar como Aplicación web: ejecutar como "Yo", acceso "Cualquier usuario".
 * En Vercel: APPS_SCRIPT_URL (URL /exec) y APPS_SCRIPT_TOKEN. Sin el token correcto no devuelve nada.
 */
// Sheet que se lee cuando el script no está pegado dentro de un Sheet (se puede cambiar con la propiedad SHEET_ID).
var SHEET_ID_POR_DEFECTO = '1hN2usY1DbYGHzIcIigpKGppaXPdJpMoEbvb_lLZil24';
var HOJAS = [
  'Dashboard General', 'Registro Diario', 'Registro Semanal', 'Registro Mensual',
  'Producción de Agendas Outbound', 'Producción de Agendas Inbound', 'Pre-callings',
  'Oportunidades de Agenda', 'Seguimientos Activos', 'Cierres Pendientes', 'Cuentas por Cobrar',
  'Webinars Diciembre', 'Gestión de Referidos',
  // Hojas individuales (los nombres de setters y closers se toman del Dashboard General)
];
var MAX_FILAS = 400;

function doGet(e) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TOKEN') || (typeof TOKEN_LOCAL !== 'undefined' ? TOKEN_LOCAL : '');
  if (!token || !e || !e.parameter || e.parameter.token !== token) {
    return salida({ error: 'no autorizado' });
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(props.getProperty('SHEET_ID') || SHEET_ID_POR_DEFECTO);
  var nombres = HOJAS.slice();
  var dg = ss.getSheetByName('Dashboard General');
  if (dg) {
    // Agrega las hojas de cada closer y setter que figuran en el Dashboard General.
    dg.getDataRange().getDisplayValues().forEach(function (fila) {
      var n = String(fila[1] || '').trim();
      if (n && ss.getSheetByName(n) && nombres.indexOf(n) < 0) nombres.push(n);
    });
  }
  var hojas = {};
  nombres.forEach(function (n) {
    var sh = ss.getSheetByName(n);
    if (!sh) return;
    var filas = Math.min(sh.getLastRow(), MAX_FILAS), cols = sh.getLastColumn();
    hojas[n] = filas && cols ? sh.getRange(1, 1, filas, cols).getDisplayValues() : [];
  });
  return salida({ leido: new Date().toISOString(), hojas: hojas });
}

function crearToken() {
  var t = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('TOKEN', t);
  Logger.log('Token para Vercel (APPS_SCRIPT_TOKEN): ' + t);
}

function salida(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
