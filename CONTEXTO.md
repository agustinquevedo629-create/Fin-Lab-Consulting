# CONTEXTO — Fin Lab Consulting

Memoria entre sesiones. **Léelo al empezar** y **actualízalo al terminar cada función o cambio** (qué hay, dónde vive, decisiones y despliegue).

_Última actualización: 21 dic 2026_

## 1. Qué hay

Proyecto recién arrancado. Objetivo general: sistemas y trackers para Fin Lab Consulting (sitio web + herramientas sobre Google Sheets / Apps Script).

| Pieza | Estado |
|---|---|
| Sitio web | Solo un `index.html` provisional ("sitio en construcción"), publicado en Vercel. |
| Tracker comercial (prototipo) | Página web estática en `/tracker/` con datos de diciembre 2026: contenido y ángulos que venden, recorrido de cada cliente y embudo del equipo contra metas. Es un prototipo para mostrar al dueño; datos congelados, sin conexión en vivo. |
| Trackers en Google Sheets | El equipo sigue usando su tracker comercial de Google Sheets (no está en este repo). |
| Scripts de Apps Script | Aún no creados. Entorno local listo (ver §3). |

## 2. Dónde vive cada cosa

### En este repo (`agustinquevedo629-create/Fin-Lab-Consulting`)
| Ruta | Qué es |
|---|---|
| `index.html` | Página provisional del sitio. |
| `tracker/index.html` | Prototipo del tracker comercial (HTML + JS sin dependencias). |
| `tracker/data.js` | Datos del prototipo, generados por el script. No editar a mano. |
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
| Datos crudos del tracker | Carpeta compartida del proyecto en Claude: `tracker-comercial/datos/` (cierres.txt, pre.txt, piezas.csv, angulos.csv). Tienen nombres reales: no subir al repo. |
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

### Apps Script (cuando exista)
Desde el Mac, en la carpeta del script:
```bash
clasp push      # sube el código local a Apps Script
clasp deploy    # crea una versión/despliegue (web app o API)
```
Documentar aquí el `scriptId` de cada proyecto y la hoja a la que está ligado.

## 6. Pendientes / próximos pasos

- Tracker comercial: Agustín revisa los ángulos propuestos y lo muestra al dueño. Para la versión final: conectar GoHighLevel y Notion con cuentas de la empresa (API de solo lectura), una palabra clave única por pieza, y evaluar hacer privado el repo o proteger la URL.
- Reemplazar el `index.html` provisional por el sitio real.

---
### Cómo actualizar este archivo
Al terminar cada función: agregar en §1 qué hay nuevo, en §2 dónde vive, en §4 cualquier decisión con su motivo, en §5 si cambió el despliegue, y cambiar la fecha de arriba.
