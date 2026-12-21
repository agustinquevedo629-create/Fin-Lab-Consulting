# CONTEXTO — Fin Lab Consulting

Memoria entre sesiones. **Léelo al empezar** y **actualízalo al terminar cada función o cambio** (qué hay, dónde vive, decisiones y despliegue).

_Última actualización: 21 dic 2026_

## 1. Qué hay

Proyecto recién arrancado. Objetivo general: sistemas y trackers para Fin Lab Consulting (sitio web + herramientas sobre Google Sheets / Apps Script).

| Pieza | Estado |
|---|---|
| Sitio web | Solo un `index.html` provisional ("sitio en construcción"), publicado en Vercel. |
| Tracker comercial (prototipo) | Página web estática en `/tracker/` con datos de diciembre 2026 y 4 pestañas: **Ventas** (todas las estadísticas de todas las hojas del tracker comercial: dashboard general, embudo y conversiones, closers, setters con todas sus métricas, tipo de lead y profesión, objeciones, registros diario/semanal/mensual, producción inbound/outbound, pre-callings, oportunidades, seguimientos, cierres pendientes, cuentas por cobrar), **Marketing** (piezas publicadas con vistas/alcance/interacciones de Notion, semana a semana, por cuenta, formato y ángulo, multiplicador contra la mediana de la cuenta, embudo de leads de GoHighLevel), **Contenido que vende** (atribución pieza/ángulo → agendas y ventas) y **Recorrido de cada cliente**. Es un prototipo para mostrar al dueño; datos congelados, sin conexión en vivo. |
| Trackers en Google Sheets | El equipo sigue usando su tracker comercial de Google Sheets (no está en este repo). |
| Scripts de Apps Script | Aún no creados. Entorno local listo (ver §3). |

## 2. Dónde vive cada cosa

### En este repo (`agustinquevedo629-create/Fin-Lab-Consulting`)
| Ruta | Qué es |
|---|---|
| `index.html` | Página provisional del sitio. |
| `tracker/index.html` | Prototipo del tracker comercial (HTML + JS sin dependencias). |
| `tracker/data.js` | Datos del prototipo, generados por el script. No editar a mano. |
| `api/ventas.js` + `api/_parse.js` | Función de Vercel `GET /api/ventas`: llama al Apps Script del Sheet, busca cada número por su etiqueta y devuelve las ventas en vivo (clientes en iniciales). El panel la consulta al abrir y cada 2 minutos; si falla, muestra la foto de `data.js`. |
| `apps-script/tracker-api/Code.gs` | Apps Script que se pega en el Google Sheet (Extensiones > Apps Script) y se publica como aplicación web; devuelve las hojas en JSON solo con el token. |
| `middleware.js` | Contraseña (Basic Auth) para `/tracker` y `/api` cuando existe `PANEL_PASSWORD` en Vercel. |
| `package.json` | Solo marca el proyecto como módulos ES; no hay dependencias ni build. |
| `scripts/build_tracker_data.py` | Arma `tracker/data.js` a partir de los datos crudos (con nombres) que viven FUERA del repo. |
| `CONTEXTO.md` | Este archivo: memoria del proyecto. |
| `CLAUDE.md` | Indica a Claude que lea y actualice este archivo. |

### Fuera del repo
| Qué | Dónde |
|---|---|
| Código fuente | GitHub: https://github.com/agustinquevedo629-create/Fin-Lab-Consulting (rama principal `main`) |
| Sitio publicado | Vercel, plan Hobby, equipo `agustin-quevedo`, proyecto `fin-lab-consulting` → https://fin-lab-consulting.vercel.app |
| Google Sheets / Apps Script / Drive | Cuenta de Google del dueño (la misma conectada a Claude con el conector de Drive/Docs/Sheets) |
| Entorno local | Mac (MacBook Air) de Agustín, carpeta `~/Fin Lab Consulting` |
| Datos crudos del tracker | Carpeta compartida del proyecto en Claude: `tracker-comercial/datos/` (cierres.txt, pre.txt, piezas.csv, angulos.csv, sheet_ventas.json = foto de todas las hojas de ventas del Sheet, notion_planificador.csv = export del Planificador con métricas en Notas). Tienen nombres reales: no subir al repo. |
| Tracker comercial del equipo | Google Sheets "Tracker Comercial Diciembre 2026" (cuenta de la empresa, copia compartida con Agustín). |
| Calendario de contenido y Matriz de Ángulos | Notion de Fin Lab ("FIN LAB | Calendario Estratégico de Contenido"). |
| Leads, conversaciones y agendas | GoHighLevel de la empresa (Agustín no es admin). |
| Revisión de ángulos por pieza | Google Sheets "Ángulos de contenido diciembre 2026 · propuesta para revisar" (Drive de Agustín). |

## 3. Cuentas y herramientas

- **GitHub:** usuario `agustinquevedo629-create`.
- **Vercel:** cuenta Hobby creada con GitHub. La app de GitHub de Vercel tiene acceso solo a este repo.
- **Google:** una sola cuenta es dueña de Sheets y Apps Script; el conector de Google Drive/Docs/Sheets de Claude está conectado a esa misma cuenta.
- **Mac local:** Node 26 LTS y `clasp` 3.4.1 instalados, con sesión iniciada en la cuenta de Google. La Apps Script API está activada.
- **Códigos de verificación** (Vercel, GitHub, etc.): los escribe Agustín, nunca Claude.

## 4. Decisiones tomadas

- (21 dic) Tiempo real de ventas: Apps Script publicado como web app con token (no hace falta Google Cloud ni cuenta de servicio) + función de Vercel que lo lee; contraseña con middleware. Se eligió Apps Script porque Agustín ya tiene cuenta de Google y no es admin de nada de la empresa. Para el uso real, el script va en el Sheet que edita el equipo, no en la copia.
- (21 dic) Se quitó la sección "Indicadores contra las metas" de Ventas (a Agustín no le gustaba). Se agregaron gráficos SVG/HTML propios, sin librerías (funciones `hbars`, `cols`, `linea` en `tracker/index.html`, tooltip al pasar el mouse), en Ventas y Marketing. Objetivo siguiente: datos en tiempo real (ver §6).

- (21 dic) El panel muestra TODAS las estadísticas de ventas y de marketing, no solo los KPIs principales. Multiplicador de una pieza = vistas / mediana de vistas de su misma cuenta (definición del SOP). Ventas en el panel salen de una foto del Sheet; para que se actualice solo hará falta leer el Sheet por API (cuenta de la empresa).

| Fecha | Decisión | Motivo |
|---|---|---|
| 18 dic 2026 | Hosting del sitio en Vercel (plan Hobby) conectado a GitHub. | Despliegue automático y gratuito. |
| 18 dic 2026 | Se borró el proyecto duplicado `fin-lab-consulting-b5wt` en Vercel; queda solo `fin-lab-consulting`. | Evitar dos despliegues del mismo repo. |
| 18 dic 2026 | Se subió un `index.html` provisional. | El repo estaba vacío y Vercel necesitaba algo que publicar. |
| 18 dic 2026 | Trackers en Google Sheets + Apps Script, gestionados con `clasp` desde el Mac. | Todo vive en la cuenta de Google del dueño. |
| 18 dic 2026 | `CONTEXTO.md` es la memoria entre sesiones y se actualiza al terminar cada función. | No tener que reexplicar el proyecto en cada conversación. |

| 21 dic 2026 | Tracker comercial como prototipo con datos congelados, sin tokens de GoHighLevel ni Notion. | Agustín no es admin de GoHighLevel; primero se muestra al dueño y después se conecta con las cuentas de la empresa. |
| 21 dic 2026 | La pieza de contenido se identifica por el ID del reel de Instagram, no por la palabra del CTA. | Las palabras clave se repiten entre piezas; el ID del reel está en la columna Video del Planificador de Notion. |
| 21 dic 2026 | Clientes solo con iniciales en la web; datos crudos fuera del repo. | El repo y la URL de Vercel son públicos. |
| 21 dic 2026 | Venta = el cliente pagó algo (aunque sea una cuota). Metas: asistencia ≥60%, oferta ≥90%, cierre s/ asistidas 40–50%, cobrado s/ vendido ≥80%. | Definido por Agustín. |

## 5. Cómo se despliega

### Sitio web (Vercel)
- **Producción:** cada push (o merge de PR) a `main` se despliega solo en https://fin-lab-consulting.vercel.app.
- **Vista previa:** cada push a otra rama / PR genera una URL de preview en Vercel.
- No hay paso de build: es HTML estático. Si se agrega un framework, documentar aquí el comando de build.
- Tracker: https://fin-lab-consulting.vercel.app/tracker/
- Para actualizar sus datos: actualizar los archivos de `tracker-comercial/datos/`, correr `python3 scripts/build_tracker_data.py` (o con `TRACKER_DATA_DIR=<carpeta>`), y subir el `tracker/data.js` nuevo.

### Ventas en vivo (paso 1 del tiempo real)
1. En el Google Sheet del tracker: Extensiones > Apps Script, pegar `apps-script/tracker-api/Code.gs`, ejecutar `crearToken` y copiar el token del registro.
2. Implementar > Nueva implementación > Aplicación web (ejecutar como yo, acceso: cualquier usuario). Copiar la URL.
3. Vercel > proyecto > Settings > Environment Variables: `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `PANEL_PASSWORD` (y opcional `PANEL_USER`, por defecto `finlab`). Volver a desplegar.
4. Al abrir el tracker pide usuario y contraseña; arriba dice "En vivo" con la hora de la última lectura.
Si se agrega una hoja nueva o se cambia el texto de una etiqueta del Sheet, revisar `api/_parse.js`.

### Apps Script (cuando exista)
Desde el Mac, en la carpeta del script:
```bash
clasp push      # sube el código local a Apps Script
clasp deploy    # crea una versión/despliegue (web app o API)
```
Documentar aquí el `scriptId` de cada proyecto y la hoja a la que está ligado.

## 6. Pendientes / próximos pasos

- Tracker comercial: Agustín revisa los ángulos propuestos y lo muestra al dueño. Para la versión final: conectar GoHighLevel y Notion con cuentas de la empresa (API de solo lectura), una palabra clave única por pieza, y evaluar hacer privado el repo o proteger la URL.
- Tracker de contenido (SOP Evolve): falta seguidores nuevos y skip rate (API de Instagram vía app de Meta, con la cuenta de la empresa), leads por pieza para todas las piezas y guardar histórico semanal propio desde el día 1. Las métricas de Notion se cargan a mano en Notas ("20/12 · Alc · Vis · Int").
- Tiempo real (propuesto 21 dic): función serverless en Vercel (`/api/...`) que lee el Sheet con una cuenta de servicio de Google (clave en variables de entorno de Vercel), GoHighLevel API v2 + webhooks, y Meta Graph API para Instagram/Facebook; histórico diario guardado aparte; proteger la URL antes de mostrar datos reales.
- Reemplazar el `index.html` provisional por el sitio real.

---
### Cómo actualizar este archivo
Al terminar cada función: agregar en §1 qué hay nuevo, en §2 dónde vive, en §4 cualquier decisión con su motivo, en §5 si cambió el despliegue, y cambiar la fecha de arriba.
