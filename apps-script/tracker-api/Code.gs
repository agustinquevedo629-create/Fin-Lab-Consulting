/**
 * API de solo lectura del tracker comercial para el panel de Vercel.
 *
 * Se pega en el Google Sheet del tracker: Extensiones > Apps Script.
 * 1. Ejecutar una vez `crearToken` y copiar el token del registro de ejecución.
 * 2. Implementar > Nueva implementación > Aplicación web: ejecutar como "Yo", acceso "Cualquier usuario".
 * 3. Cargar en Vercel APPS_SCRIPT_URL (la URL de la implementación) y APPS_SCRIPT_TOKEN (el token).
 * Sin el token correcto no devuelve nada.
 */
var HOJAS = [
  'Dashboard General', 'Registro Diario', 'Registro Semanal', 'Registro Mensual',
  'Producción de Agendas Outbound', 'Producción de Agendas Inbound', 'Pre-callings',
  'Oportunidades de Agenda', 'Seguimientos Activos', 'Cierres Pendientes', 'Cuentas por Cobrar',
  'Webinars Diciembre', 'Gestión de Referidos',
  // Hojas individuales (los nombres de setters y closers se toman del Dashboard General)
];
var MAX_FILAS = 400;

function doGet(e) {
  var token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || !e || !e.parameter || e.parameter.token !== token) {
    return salida({ error: 'no autorizado' });
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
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
