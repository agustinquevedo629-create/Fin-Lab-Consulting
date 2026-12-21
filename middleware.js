// Contraseña para el tracker y su API (Vercel Routing Middleware).
// Se activa cuando existe PANEL_PASSWORD en las variables de entorno de Vercel.
// Usuario: PANEL_USER (por defecto "finlab").
export const config = { matcher: ['/tracker', '/tracker/:path*', '/api/:path*'] };

export default function middleware(request) {
  const pass = process.env.PANEL_PASSWORD;
  if (!pass) return; // sin contraseña configurada: queda como el prototipo (solo foto con iniciales)
  const user = process.env.PANEL_USER || 'finlab';
  const auth = request.headers.get('authorization') || '';
  if (auth.startsWith('Basic ')) {
    try {
      const [u, ...p] = atob(auth.slice(6)).split(':');
      if (u === user && p.join(':') === pass) return;
    } catch (e) { /* encabezado inválido */ }
  }
  return new Response('Acceso restringido', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Tracker Fin Lab", charset="UTF-8"' } });
}
