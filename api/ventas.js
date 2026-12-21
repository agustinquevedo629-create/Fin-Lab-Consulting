// GET /api/ventas: lee el tracker comercial en vivo (Apps Script del Google Sheet) y devuelve
// el objeto `ventas` del panel, con clientes solo en iniciales.
// Variables de entorno en Vercel: APPS_SCRIPT_URL, APPS_SCRIPT_TOKEN y PANEL_PASSWORD (la contraseña
// la exige middleware.js; sin ella este endpoint no entrega datos).
import { parseVentas } from './_parse.js';

export default async function handler(req, res) {
  const { APPS_SCRIPT_URL, APPS_SCRIPT_TOKEN, PANEL_PASSWORD } = process.env;
  if (!PANEL_PASSWORD) return res.status(503).json({ error: 'Falta configurar PANEL_PASSWORD' });
  if (!APPS_SCRIPT_URL || !APPS_SCRIPT_TOKEN) return res.status(503).json({ error: 'Falta configurar APPS_SCRIPT_URL y APPS_SCRIPT_TOKEN' });
  try {
    const url = APPS_SCRIPT_URL + (APPS_SCRIPT_URL.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(APPS_SCRIPT_TOKEN);
    const r = await fetch(url, { redirect: 'follow' });
    const data = await r.json();
    if (!r.ok || data.error || !data.hojas) return res.status(502).json({ error: 'El Sheet no respondió bien', detalle: data.error || r.status });
    const ventas = parseVentas(data.hojas);
    ventas.actualizado = data.leido || ventas.actualizado;
    res.setHeader('Cache-Control', 'private, max-age=60');
    return res.status(200).json(ventas);
  } catch (e) {
    return res.status(502).json({ error: 'No se pudo leer el Sheet' });
  }
}
