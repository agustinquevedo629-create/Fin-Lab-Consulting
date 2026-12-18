# CONTEXTO — Fin Lab Consulting

Memoria entre sesiones. **Léelo al empezar** y **actualízalo al terminar cada función o cambio** (qué hay, dónde vive, decisiones y despliegue).

_Última actualización: 18 dic 2026_

## 1. Qué hay

Proyecto recién arrancado. Objetivo general: sistemas y trackers para Fin Lab Consulting (sitio web + herramientas sobre Google Sheets / Apps Script).

| Pieza | Estado |
|---|---|
| Sitio web | Solo un `index.html` provisional ("sitio en construcción"), publicado en Vercel. |
| Trackers en Google Sheets | Aún no creados. |
| Scripts de Apps Script | Aún no creados. Entorno local listo (ver §3). |

## 2. Dónde vive cada cosa

### En este repo (`agustinquevedo629-create/Fin-Lab-Consulting`)
| Ruta | Qué es |
|---|---|
| `index.html` | Página provisional del sitio. |
| `CONTEXTO.md` | Este archivo: memoria del proyecto. |
| `CLAUDE.md` | Indica a Claude que lea y actualice este archivo. |

### Fuera del repo
| Qué | Dónde |
|---|---|
| Código fuente | GitHub: https://github.com/agustinquevedo629-create/Fin-Lab-Consulting (rama principal `main`) |
| Sitio publicado | Vercel, plan Hobby, equipo `agustin-quevedo`, proyecto `fin-lab-consulting` → https://fin-lab-consulting.vercel.app |
| Google Sheets / Apps Script / Drive | Cuenta de Google del dueño (la misma conectada a Claude con el conector de Drive/Docs/Sheets) |
| Entorno local | Mac (MacBook Air) de Agustín, carpeta `~/Fin Lab Consulting` |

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

## 5. Cómo se despliega

### Sitio web (Vercel)
- **Producción:** cada push (o merge de PR) a `main` se despliega solo en https://fin-lab-consulting.vercel.app.
- **Vista previa:** cada push a otra rama / PR genera una URL de preview en Vercel.
- No hay paso de build: es HTML estático. Si se agrega un framework, documentar aquí el comando de build.

### Apps Script (cuando exista)
Desde el Mac, en la carpeta del script:
```bash
clasp push      # sube el código local a Apps Script
clasp deploy    # crea una versión/despliegue (web app o API)
```
Documentar aquí el `scriptId` de cada proyecto y la hoja a la que está ligado.

## 6. Pendientes / próximos pasos

- Definir el primer tracker o sistema a construir.
- Reemplazar el `index.html` provisional por el sitio real.

---
### Cómo actualizar este archivo
Al terminar cada función: agregar en §1 qué hay nuevo, en §2 dónde vive, en §4 cualquier decisión con su motivo, en §5 si cambió el despliegue, y cambiar la fecha de arriba.
