// Convierte las hojas del tracker comercial (valores tal como se ven en Google Sheets)
// en el objeto `ventas` que dibuja tracker/index.html. Busca cada número por su etiqueta,
// así que sigue funcionando si se agregan filas o columnas en el Sheet.
// Los clientes salen solo con iniciales: el repo y la URL pueden ser públicos.

const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12 };
const MES_NOMBRE = ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const t = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
export function num(v) {
  const s = t(v).replace(/[$%\s]/g, '').replace(/,/g, '');
  if (!s || s === '—' || s === '-') return 0;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}
// "01-dic-2026" -> "2026-12-01"
export function iso(v) {
  const m = t(v).toLowerCase().match(/^(\d{1,2})-([a-z]+)\.?-(\d{4})$/);
  if (!m || !MESES[m[2]]) return '';
  return `${m[3]}-${String(MESES[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}
export function ini(nombre) {
  let n = t(nombre).replace(/\(.*?\)/g, '').replace(/^(Dra?\.?|Lcdo\/Insp\.)\s+/, '').replace(/[^\p{L}\p{N}\s.]/gu, '');
  const partes = n.split(/\s+y\s+|\s+e\s+/i).filter(Boolean);
  return partes.map(p => { const w = p.split(/\s+/).filter(Boolean); return w.length ? w.slice(0, 2).map(x => x[0].toUpperCase() + '.').join('') : '?'; }).join(' y ') || '?';
}

function buscar(g, texto) {
  for (let r = 0; r < g.length; r++) for (let c = 0; c < (g[r] || []).length; c++) if (t(g[r][c]) === texto) return [r, c];
  return null;
}
const abajo = (g, texto) => { const p = buscar(g, texto); return p ? (g[p[0] + 1] || [])[p[1]] : ''; };
const derecha = (g, texto) => {
  const p = buscar(g, texto); if (!p) return '';
  const fila = g[p[0]];
  for (let c = p[1] + 1; c < fila.length; c++) if (t(fila[c]) !== '') return fila[c];
  return '';
};
// Filas debajo de un encabezado (fila cuyo texto en la columna c es `texto`) hasta la primera vacía o `fin`.
function filas(g, texto, { col = null, fin = 'TOTAL', max = 1000, segunda = null } = {}) {
  let p = null;
  for (let r = 0; r < g.length && !p; r++) for (let c = 0; c < (g[r] || []).length; c++) {
    if (t(g[r][c]) === texto && (col == null || c === col) && (segunda == null || t(g[r][c + 1]) === segunda)) { p = [r, c]; break; }
  }
  if (!p) return [];
  const out = [];
  for (let r = p[0] + 1; r < g.length && out.length < max; r++) {
    const f = (g[r] || []).slice(p[1]);
    if (!t(f[0]) || t(f[0]) === fin) break;
    out.push(f);
  }
  return out;
}

function setter(g, d, nombre) {
  const pctDe = l => num(derecha(g, l));
  const prof = {};
  for (const k of ['Dueño de Negocio', 'Empleado', 'Otro', 'Abogado', 'Médico', 'Ingeniero']) prof[k === 'Dueño de Negocio' ? 'Dueño de negocio' : k] = pctDe('% Profesión: ' + k);
  const llam = num(derecha(g, 'Cantidad de Llamadas')), resp = num(derecha(g, 'Cantidad de Respuestas')), conv = num(derecha(g, 'Cantidad de Conversaciones Significativas'));
  return {
    nombre, meta: num(abajo(g, 'Objetivo Mensual (USD)')), cash: num(d[1]), revenue: num(d[2]), cierres: num(d[3]), aov: num(d[4]), ofertas: num(d[5]),
    asistidas: num(d[6]), agendas: num(d[7]), cierre_asist: num(d[8]), cierre_tot: num(d[9]), cobro: num(d[10]),
    agendas_nuevas: num(abajo(g, 'Agendas Nuevas')), llamadas: llam, respuestas: resp, conv, propuestas: num(derecha(g, 'Cantidad de Propuestas de Agenda')),
    ofertas_tot: pctDe('% Ofertas sobre Total de Agendas'), ofertas_asist: pctDe('% Ofertas sobre Agendas Asistidas'), asistencia: pctDe('% de Asistencia sobre Total de Agendas'),
    agend_prop: pctDe('% Agendamiento sobre Propuestas de Agenda'), agend_conv: pctDe('% Agendamiento sobre Conversaciones Significativas'),
    prop_conv: pctDe('% Propuestas de Agenda sobre Conversaciones Significativas'),
    resp_llam: buscar(g, '% de Respuesta sobre Total de Llamadas') ? pctDe('% de Respuesta sobre Total de Llamadas') : (llam ? resp * 100 / llam : 0),
    conv_resp: buscar(g, '% Conversación Significativa sobre Total de Respuestas') ? pctDe('% Conversación Significativa sobre Total de Respuestas') : (resp ? conv * 100 / resp : 0),
    tipo: { A: pctDe('% Leads Tipo A sobre Agendas Totales'), B: pctDe('% Leads Tipo B sobre Agendas Totales'), C: pctDe('% Leads Tipo C sobre Agendas Totales') },
    prof,
  };
}

export function parseVentas(hojas, hoy = new Date()) {
  const H = n => hojas[n] || [];
  const dg = H('Dashboard General');
  const mesFila = (dg[(buscar(dg, 'Mes a Visualizar:') || [0])[0]] || []).map(t);
  const mes = mesFila.find(x => /^\d{4}-\d{2}$/.test(x)) || hoy.toISOString().slice(0, 7);
  const [anio, mesN] = mes.split('-').map(Number);
  const hoyIso = new Date(hoy.getTime() - 3 * 3600e3).toISOString().slice(0, 10); // hora de Argentina
  const delMes = f => f.startsWith(mes) && f <= hoyIso;

  const dashboard = {
    meta: num(abajo(dg, 'Objetivo Mensual (USD)')), cash: num(abajo(dg, 'Cash Collected (USD)')), revenue: num(abajo(dg, 'Revenue (USD)')),
    aov: num(abajo(dg, 'AOV Promedio (USD)')), cierres: num(abajo(dg, 'Cantidad de Cierres')), ofertas: num(abajo(dg, 'Ofertas Realizadas')),
    asistidas: num(abajo(dg, 'Agendas Asistidas')), agendas: num(abajo(dg, 'Agendas Totales')), propuestas: num(abajo(dg, 'Propuestas de Agenda')),
    asistencia: num(abajo(dg, '% de Asistencia')), cierre_asistidas: num(abajo(dg, '% Cierre s/ Asistidas')), cierre_totales: num(abajo(dg, '% Cierre s/ Totales')), cobro: num(abajo(dg, '% de Cobro')),
  };
  const embudo = filas(dg, 'Etapa').map(f => [t(f[0]), num(f[1])]);
  const conversiones = filas(dg, 'Indicador').map(f => { const l = t(f[0]).replace(/^% /, '').replace(/^de /, '').replace(/ s\/ /g, ' sobre '); return [l[0].toUpperCase() + l.slice(1).toLowerCase(), num(f[2])]; });
  const objeciones = filas(dg, 'Objeción Principal').map(f => [t(f[0]), num(f[2])]);
  const tipo_lead = filas(dg, 'Tipo de Lead').map(f => [t(f[0]).replace('Tipo ', ''), num(f[1])]);
  const closers = filas(dg, 'Closer', { segunda: 'Cash Collected' }).map(f => ({
    nombre: t(f[0]), cash: num(f[1]), revenue: num(f[2]), cierres: num(f[3]), aov: num(f[4]), ofertas: num(f[5]), asistidas: num(f[6]), agendas: num(f[7]),
    cierre_asist: num(f[8]), cierre_tot: num(f[9]), cobro: num(f[10]) }));
  const filasSet = filas(dg, 'Setter', { segunda: 'Cash Collected' });
  const setters = filasSet.filter(f => !/^Compartidas/.test(t(f[0]))).map(f => setter(H(t(f[0])), f, t(f[0])));
  const comp = filasSet.find(f => /^Compartidas/.test(t(f[0])));

  // Profesión general: hoja del closer principal
  const cg = H(closers[0] ? closers[0].nombre : '');
  const profesion = ['Dueño de Negocio', 'Empleado', 'Otro', 'Abogado', 'Médico', 'Ingeniero']
    .map(k => [k === 'Dueño de Negocio' ? 'Dueño de negocio' : k, num(derecha(cg, '% Profesión: ' + k))]).sort((a, b) => b[1] - a[1]);

  const reg = (hoja, primera) => filas(H(hoja), primera, { col: 0 });
  const diario = reg('Registro Diario', 'Fecha').map(f => [iso(f[0]), ...f.slice(1, 12).map(num)]).filter(f => f[0] && delMes(f[0]));
  const inicioMes = new Date(Date.UTC(anio, mesN - 1, 1) - 6 * 864e5).toISOString().slice(0, 10);
  const semanal = reg('Registro Semanal', 'Semana (lunes)').map(f => [iso(f[0]), ...f.slice(1, 12).map(num)])
    .filter(f => f[0] && f[0] >= inicioMes && f[0] <= hoyIso).map(f => [`${+f[0].slice(8)}-${Object.keys(MESES).find(k => MESES[k] === +f[0].slice(5, 7))}`, ...f.slice(1)]);
  const etiquetaMes = Object.keys(MESES).find(k => MESES[k] === mesN && k !== 'sept') + '-' + anio;
  const mensual = reg('Registro Mensual', 'Mes').filter(f => t(f[0]).toLowerCase() === etiquetaMes)
    .map(f => [`${MES_NOMBRE[mesN][0].toUpperCase()}${MES_NOMBRE[mesN].slice(1)} ${anio}`, ...f.slice(1, 12).map(num)]);

  const prod = (hoja, n) => reg(hoja, 'Fecha').map(f => [iso(f[0]), t(f[1]), ...f.slice(2, 2 + n).map(num)]).filter(f => f[0] && f[1] && f[0].startsWith(mes));
  const sumar = (rows, campos) => {
    const m = new Map();
    for (const r of rows) { const a = m.get(r[1]) || campos.map(() => 0); campos.forEach((_, i) => { a[i] += r[2 + i]; }); m.set(r[1], a); }
    return [...m].map(([s, v]) => Object.assign({ setter: s }, ...campos.map((c, i) => ({ [c]: v[i] }))));
  };

  const pre = H('Pre-callings');
  const preTot = {
    agendados: num(abajo(pre, 'Pre-callings Agendados')), confirmaron: num(abajo(pre, 'Confirmaron')), no_confirmaron: num(abajo(pre, 'No Confirmaron')),
    asistieron: num(abajo(pre, 'Asistieron')), no_asistieron: num(abajo(pre, 'No Asistieron')), cualificados: num(abajo(pre, 'Cualificados')),
    a_closer: num(abajo(pre, 'Avanzaron a Agenda con Closer')), seguimiento: num(abajo(pre, 'En Seguimiento')),
    asistencia: num(abajo(pre, '% Asistencia (Asistieron / Agendados)')), avance: num(abajo(pre, '% Avance a Closer (Avanzaron / Asistieron)')),
  };
  const preMiembros = filas(pre, 'Miembro Asignado').map(f => [t(f[0]), ...f.slice(1, 10).map(num)]);

  const op = H('Oportunidades de Agenda');
  const sg = H('Seguimientos Activos');
  const pe = H('Cierres Pendientes');
  const cobrar = filas(H('Cuentas por Cobrar'), 'Cliente', { col: 0 }).filter(f => num(f[3])).map(f => ({
    cliente: ini(f[0]), programa: t(f[2]), revenue: num(f[3]), cash: num(f[4]), saldo: num(f[3]) - num(f[4]), proxima: iso(f[6]), estado: t(f[8]) }));
  const web = H('Webinars Diciembre');

  return {
    fuente: 'Google Sheets en vivo', actualizado: new Date().toISOString(), mes: `${MES_NOMBRE[mesN]} ${anio}`,
    dashboard, embudo, conversiones, objeciones, tipo_lead, profesion, closers, setters, compartidas: comp ? num(comp[3]) : 0,
    semanal, mensual, diario,
    precallings: { total: preTot, miembros: preMiembros },
    pendientes: {
      total: num(abajo(pe, 'Cierres Pendientes')), calientes: num(abajo(pe, 'Leads Calientes')), tibios: num(abajo(pe, 'Leads Tibios')), frios: num(abajo(pe, 'Leads Fríos')),
      cash: num(abajo(pe, 'Cash Collected Pendiente de Cobrar (USD)')),
      closers: filas(pe, 'Closer', { segunda: 'Cierres Pendientes' }).map(f => [t(f[0]), ...f.slice(1, 6).map(num)]),
      detalle: filas(pe, 'Closer', { segunda: 'Lead / Nombre' }).map(f => [t(f[0]), ini(f[1]), iso(f[2]), t(f[4]), num(f[5]), t(f[6]), t(f[7]), t(f[10])]),
    },
    seguimientos: {
      total: num(abajo(sg, 'Leads en Seguimiento')), sin_contactar: num(abajo(sg, 'Sin contactar')), sin_respuesta: num(abajo(sg, 'Contactado - Sin respuesta')),
      respondio: num(abajo(sg, 'Respondió')), conversacion: num(abajo(sg, 'En conversación')), recuperados: num(abajo(sg, 'Recuperado - Nueva agenda')), no_recuperado: num(abajo(sg, 'No recuperado')),
      miembros: filas(sg, 'Miembro Asignado').map(f => [t(f[0]), ...f.slice(1, 8).map(num), num(f[9])]),
    },
    oportunidades: {
      total: num(abajo(op, 'Total de Oportunidades')), contactados: num(abajo(op, 'Contactados')), respondio: num(abajo(op, 'Respondió')),
      conversacion: num(abajo(op, 'Conversación Significativa')), propuesta: num(abajo(op, 'Propuesta de Agenda')), agendados: num(abajo(op, 'Agendados')), dejaron: num(abajo(op, 'Dejaron de Responder')),
      miembros: filas(op, 'Miembro Asignado').map(f => [t(f[0]), ...f.slice(1, 7).map(num)]),
    },
    cobrar,
    webinars: { cargados: filas(web, 'Webinar', { col: 0, fin: 'Todos los webinars' }).length, con_datos: filas(web, 'Webinar', { col: 0, fin: 'Todos los webinars' }).filter(f => num(f[5])).length },
    referidos: filas(H('Gestión de Referidos'), 'Fecha', { col: 0 }).length,
    outbound_setter: sumar(prod('Producción de Agendas Outbound', 6), ['llamadas', 'mensajes', 'respuestas', 'conv', 'propuestas', 'agendas']),
    inbound_setter: sumar(prod('Producción de Agendas Inbound', 10), ['leads', 'respuestas', 'conv', 'propuestas', 'agendas', 'seguimientos', 'seg_resp', 'seg_conv', 'seg_prop', 'seg_agendas']),
  };
}
