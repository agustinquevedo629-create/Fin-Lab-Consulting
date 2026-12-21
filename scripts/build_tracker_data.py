"""Genera tracker/data.js para el prototipo del tracker comercial (diciembre 2026).

Fuentes (copiadas a mano al 21 dic 2026, ver CONTEXTO.md):
- $TRACKER_D/cierres.txt  : hoja "Producción de Cierres" del tracker comercial (Google Sheets)
- $TRACKER_D/pre.txt      : hoja "Pre-callings"
- $TRACKER_D/piezas.csv   : Planificador de Contenido Corto (export de Notion) con ángulo propuesto
- $TRACKER_DATA_DIR/sheet_ventas.json : foto de todas las hojas de ventas del tracker comercial (dashboards,
  registros diario/semanal/mensual, producción inbound/outbound, pre-callings, pendientes, seguimientos,
  oportunidades, cuentas por cobrar)
- $TRACKER_DATA_DIR/notion_planificador.csv : export del Planificador de Contenido Corto (métricas Alc/Vis/Int en Notas)
- Atribución por pieza y origen de ventas: "Reporte comercial de embudo completo" (1 al 18 dic)
Los nombres se publican solo con iniciales.
"""
import csv, json, os, re, unicodedata, collections
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
# Los datos crudos (con nombres) NO van al repo: viven en la carpeta del proyecto.
D = os.environ.get("TRACKER_D", "/mnt/project-files/tracker-comercial/datos")

def ini(nombre):
    n = re.sub(r"^(Dra?\.?|Lcdo/Insp\.)\s+", "", nombre.strip())
    n = re.sub(r"[^\w\s.]", "", n)
    partes = [p for p in re.split(r"\s+y\s+|\s+e\s+", n) if p]
    out = []
    for p in partes:
        w = [x for x in p.split() if x]
        out.append("".join(x[0].upper() + "." for x in w[:2]) if w else "?")
    return " y ".join(out)

# ---- Ángulos (Matriz de Notion, vigentes) ----
ANG = {}
with open(os.path.join(D, "angulos.csv"), encoding="utf-8") as f:
    for r in csv.DictReader(f):
        ANG[r["codigo"]] = r

# ---- Piezas de diciembre (Notion + ángulo propuesto) ----
piezas = list(csv.DictReader(open(os.path.join(D, "piezas.csv"), encoding="utf-8")))
pub_por_ang = collections.Counter(p["Código"] for p in piezas)

# ---- Atribución por pieza (reporte 1-18 dic) ----
ATRIB = [
  # reel, palabra, tema, codigo angulo, inferido?, leads, resp, conv, pre, agendas, asistieron, ventas, cash
  ("Dg_JB1CPHlg", "Broker", "¿Cuándo podrán los venezolanos invertir a través de Interactive Brokers?", "A18", False, 260, 105, 41, 7, 4, 2, 1, 4000),
  ("Dd7WTIXvQds", "Éxito / Excelente", "Reel de caso de éxito (no está en el Planificador)", "A20", True, 152, 58, 32, 10, 0, 0, 0, 0),
  ("Dg3Y5tHvfn9", "Calculadora", "Cómo tus decisiones pueden afectar tu portafolio (calculadora)", "A16", False, 32, 10, 4, 1, 0, 0, 0, 0),
  ("DWXderMjhsF", "Inversión", "4 ETFs (Catálogo de Contenidos, marzo)", "A14", True, 20, 9, 6, 1, 1, 1, 0, 0),
  ("DcuGfbDNh_z", "Inversión", "Pieza sin registrar en Notion", "SIN", True, 10, 3, 0, 0, 0, 0, 0, 0),
  ("Dgbo7LWAKRj", "Inversión", "05 $3,000 pueden parecer poco", "A04", False, 7, 1, 0, 0, 0, 0, 0, 0),
]
def ang_nombre(c):
    return ANG[c]["angulo"] if c in ANG else {"SIN": "Sin ángulo asignado"}.get(c, c)

contenido = []
for reel, pal, tema, c, inf, leads, resp, conv, pre, ag, asis, ven, cash in ATRIB:
    if ven > 0: senal = "Seguir publicando"
    elif pre >= 5: senal = "Probar de nuevo"
    elif leads >= 20: senal = "Mirar"
    else: senal = "Poca respuesta"
    contenido.append(dict(reel=reel, url=f"https://www.instagram.com/reel/{reel}/", palabra=pal, tema=tema,
        codigo=c, angulo=ang_nombre(c), categoria=ANG.get(c, {}).get("categoria", "—"), inferido=inf,
        leads=leads, resp=resp, conv=conv, pre=pre, agendas=ag, asistieron=asis, ventas=ven, cash=cash, senal=senal))

ang_rows = {}
for p in contenido:
    a = ang_rows.setdefault(p["codigo"], dict(codigo=p["codigo"], angulo=p["angulo"], categoria=p["categoria"],
        publicadas=pub_por_ang.get(p["codigo"], 0), piezas_con_leads=0, leads=0, pre=0, agendas=0, ventas=0, cash=0))
    a["piezas_con_leads"] += 1
    for k in ("leads", "pre", "agendas", "ventas", "cash"): a[k] += p[k]
for c, n in pub_por_ang.items():
    if c in ANG and c not in ang_rows:
        ang_rows[c] = dict(codigo=c, angulo=ANG[c]["angulo"], categoria=ANG[c]["categoria"], publicadas=n,
            piezas_con_leads=0, leads=0, pre=0, agendas=0, ventas=0, cash=0)
angulos = sorted(ang_rows.values(), key=lambda a: (-a["cash"], -a["leads"], -a["publicadas"]))
fuera_matriz = {k: pub_por_ang.get(k, 0) for k in ("T-STAV", "T-OPC", "SIN", "NO")}

# ---- Agendas con closer ----
CAMPOS = "id fecha nombre fuente programa setter confirmacion asistencia oferta resultado servicio revenue cash estado objecion".split()
agendas = [dict(zip(CAMPOS, l.rstrip("\n").split("|"))) for l in open(os.path.join(D, "cierres.txt"), encoding="utf-8") if l.strip()]
pre = [dict(zip("generado fecha nombre setter confirmo asistio cualif resultado".split(), l.rstrip("\n").split("|")))
       for l in open(os.path.join(D, "pre.txt"), encoding="utf-8") if l.strip()]

# pre-calling -> agenda con closer (cruce manual por nombre / usuario de Instagram)
PRE_A_AGENDA = {"Milton Andres Cruz": "26", "Carlos Martín León": "40", "Ligia Páez Rodríguez": "28", "reimora72": "35",
  "Navasvane": "30", "alexandromagno05": "31", "Norbertofranco92": "37", "alexisweb": "38", "clugo13_ccs": "36",
  "scrocchidamian": "32", "Claudia Suárez": "33", "Alfredo Pérez": "41", "Rodrigo Di Marzo": "45",
  "Calixto Enrique Rodriguez": "44", "Jose Guedez JG Conection": "20"}
pre_por_agenda = {PRE_A_AGENDA[p["nombre"]]: p for p in pre if p["nombre"] in PRE_A_AGENDA}

# origen y pieza por agenda (reporte de diciembre)
ORIGEN = {"30": ("Reel orgánico", "Dg_JB1CPHlg"), "31": ("Reel orgánico", "Dg_JB1CPHlg"), "32": ("Reel orgánico", "Dg_JB1CPHlg"),
  "35": ("Reel orgánico", "Dg_JB1CPHlg"), "36": ("Reel orgánico", "DWXderMjhsF"),
  "26": ("Anuncio Instagram (ID 120249555443250290)", None), "10": ("Anuncio (sin ID)", None),
  "23": ("DM orgánico de Instagram (compartió un testimonio)", None), "25": ("WhatsApp orgánico", None),
  "13": ("Cold calling", None), "33": ("Carlos IA (correo de diagnóstico)", None)}
pieza_por_reel = {p["reel"]: p for p in contenido}
recorrido = []
for a in agendas:
    o = ORIGEN.get(a["id"])
    pz = pieza_por_reel.get(o[1]) if o and o[1] else None
    pc = pre_por_agenda.get(a["id"])
    recorrido.append(dict(id=int(a["id"]), lead=ini(a["nombre"]), origen=o[0] if o else {"ADS": "Pauta (sin pieza)", "Orgánico": "Orgánico (sin pieza)"}.get(a["fuente"], a["fuente"]),
        pieza=pz["tema"] if pz else "", palabra=pz["palabra"] if pz else "", angulo=pz["angulo"] if pz else "", url=pz["url"] if pz else "",
        setter=a["setter"], precalling=pc["fecha"] if pc else "", precalling_res=pc["resultado"] if pc else "",
        agenda=a["fecha"], closer="Geronimo Género", confirmada={"Confirmada": True, "No Confirmada": False}.get(a["confirmacion"]),
        asistio={"Asistió": True, "No Asistió": False}.get(a["asistencia"]), oferta=a["oferta"] == "Si",
        resultado=a["resultado"], programa=a["servicio"], revenue=int(a["revenue"] or 0), cash=int(a["cash"] or 0),
        estado=a["estado"], objecion=a["objecion"]))

# ---- KPIs del embudo comercial (agendas con asistencia cargada) ----
cargadas = [r for r in recorrido if r["asistio"] is not None]
asist = [r for r in cargadas if r["asistio"]]
ofertas = [r for r in asist if r["oferta"]]
ventas = [r for r in recorrido if r["cash"] > 0]
rev = sum(r["revenue"] for r in ventas); cash = sum(r["cash"] for r in ventas)
conf = [r for r in cargadas if r["confirmada"] is True]; noconf = [r for r in cargadas if r["confirmada"] is False]
kpis = dict(agendas=len(cargadas), asistieron=len(asist), ofertas=len(ofertas), ventas=len(ventas), revenue=rev, cash=cash,
    asistencia_confirmadas=[sum(r["asistio"] for r in conf), len(conf)], asistencia_no_confirmadas=[sum(r["asistio"] for r in noconf), len(noconf)])

def stats(rows):
    c = [r for r in rows if r["asistio"] is not None]; a = [r for r in c if r["asistio"]]
    v = [r for r in rows if r["cash"] > 0]
    return dict(agendas=len(c), asistieron=len(a), ofertas=sum(r["oferta"] for r in a), ventas=len(v),
                revenue=sum(r["revenue"] for r in v), cash=sum(r["cash"] for r in v))
setters = []
for s in ("Carlos Perez", "Victor Lemus", "Vanesa Allasia"):
    st = stats([r for r in recorrido if r["setter"] == s]); st["setter"] = s
    ps = [p for p in pre if p["setter"] == s]; hechas = [p for p in ps if p["asistio"]]
    st.update(pre=len(ps), pre_asistieron=sum(p["asistio"] == "Si" for p in ps), pre_cargados=len(hechas),
              pre_a_closer=sum(p["resultado"].startswith("Avanzó") for p in ps))
    setters.append(st)

pre_tot = dict(agendados=len(pre), con_asistencia=sum(1 for p in pre if p["asistio"]), asistieron=sum(p["asistio"] == "Si" for p in pre),
    cualificados=sum(p["cualif"] == "Cualificado" for p in pre), a_closer=sum(p["resultado"].startswith("Avanzó") for p in pre),
    sin_asignar=sum(1 for p in pre if not p["setter"]))

objeciones = collections.Counter(r["objecion"] for r in recorrido if r["objecion"] and r["asistio"] and r["cash"] == 0)


# ---- Ventas: todas las estadísticas del tracker comercial (Google Sheets) ----
# sheet_ventas.json es una foto de las hojas del tracker (Dashboard General, registros, producción,
# pre-callings, pendientes, seguimientos, oportunidades, cuentas por cobrar). Los clientes salen solo con iniciales.
SV = json.load(open(os.path.join(D, "sheet_ventas.json"), encoding="utf-8"))
for d in SV["pendientes"]["detalle"]:
    d[1] = ini(d[1])
cobrar = []
for c in SV["cobrar"]:
    cobrar.append(dict(cliente=ini(c[0]), programa=c[1], revenue=c[2], cash=c[3], saldo=c[2] - c[3], proxima=c[4], estado=c[5]))
SV["cobrar"] = cobrar
def suma_por_setter(rows, campos):
    out = collections.OrderedDict()
    for r in rows:
        t = out.setdefault(r[1], [0] * len(campos))
        for i in range(len(campos)):
            t[i] += r[2 + i]
    return [dict(setter=k, **dict(zip(campos, v))) for k, v in out.items()]
SV["outbound_setter"] = suma_por_setter(SV["outbound"], ["llamadas", "mensajes", "respuestas", "conv", "propuestas", "agendas"])
SV["inbound_setter"] = suma_por_setter(SV["inbound"], ["leads", "respuestas", "conv", "propuestas", "agendas", "seguimientos", "seg_resp", "seg_conv", "seg_prop", "seg_agendas"])
del SV["outbound"], SV["inbound"]

# ---- Marketing: métricas por pieza del Planificador de Notion (Notas: "20/12 · Alc · Vis · Int") ----
ang_por_link = {}
for p in piezas:
    if p.get("Link"):
        ang_por_link[p["Link"].strip()] = p.get("Ángulo corregido (completar solo si está mal)") or p["Código"]
def metrica(notas, clave):
    m = re.search(clave + r"\s+([\d.]+)", notas)
    return int(m.group(1).replace(".", "")) if m else None
mk = []
with open(os.path.join(D, "notion_planificador.csv"), encoding="utf-8-sig") as f:
    for x in csv.DictReader(f):
        fe = x["Fecha"]
        if not fe.endswith("/12/2026"):
            continue
        d, mth, y = fe.split("/")
        et = [e.strip() for e in x["Etiqueta"].split("·")]
        red = et[0] if et and et[0] else "Sin red"
        cuenta = et[1] if len(et) > 1 else ""
        notas = x["Notas"]
        mk.append(dict(fecha=f"{y}-{mth}-{d}", red=red, cuenta=cuenta, formato=x["Formato"] or "Sin formato", tema=x["Tema - Estructura del Video"][:90],
                       url=x["Video"].strip(), alc=metrica(notas, "Alc"), vis=metrica(notas, "Vis"), int=metrica(notas, "Int"),
                       cruzada="cruzada" in notas, angulo=ang_por_link.get(x["Video"].strip(), "")))
def mediana(v):
    v = sorted(v); n = len(v)
    return 0 if not n else (v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2)
grupo = collections.defaultdict(list)
for p in mk:
    if p["vis"] is not None:
        grupo[(p["red"], p["cuenta"])].append(p["vis"])
for p in mk:
    med = mediana(grupo.get((p["red"], p["cuenta"]), []))
    p["mult"] = round(p["vis"] / med, 1) if p["vis"] is not None and med else None
def agrupar(clave):
    g = collections.OrderedDict()
    for p in sorted(mk, key=lambda p: clave(p)):
        k = clave(p); t = g.setdefault(k, dict(nombre=k, piezas=0, medidas=0, vis=0, alc=0, int=0, _v=[]))
        t["piezas"] += 1
        if p["vis"] is not None:
            t["medidas"] += 1; t["vis"] += p["vis"]; t["_v"].append(p["vis"])
        t["alc"] += p["alc"] or 0; t["int"] += p["int"] or 0
    out = []
    for t in g.values():
        t["mediana"] = mediana(t.pop("_v")); out.append(t)
    return sorted(out, key=lambda t: -t["vis"])
import datetime
def lunes(iso):
    dt = datetime.date.fromisoformat(iso); return (dt - datetime.timedelta(days=dt.weekday())).isoformat()
marketing = dict(
    corte_metricas="20/12/2026", piezas=sorted(mk, key=lambda p: (p["fecha"], p["red"])),
    por_cuenta=agrupar(lambda p: f"{p['red']} · {p['cuenta']}" if p["cuenta"] else p["red"]),
    por_formato=agrupar(lambda p: p["formato"]),
    por_semana=sorted(agrupar(lambda p: lunes(p["fecha"])), key=lambda t: t["nombre"]),
    por_angulo=[dict(t, nombre=f"{t['nombre']} · {ang_nombre(t['nombre'])}" if t["nombre"].startswith("A") else (t["nombre"] or "Sin ángulo"))
                for t in agrupar(lambda p: p["angulo"])])

DATA = dict(
  corte="21 de diciembre de 2026", meta=40000,
  metas=dict(asistencia=60, oferta=90, cierre=[40, 50], cobrado=80),
  embudo=[  # reporte 1-18 dic + tracker
    ["Leads nuevos", 2208], ["Respondieron", 1205], ["Conversación significativa", 654],
    ["Pre-callings agendados (desde el 11/12)", 78], ["Agendas con closer", 36], ["Asistieron", 17], ["Ofertas", 15], ["Ventas", 7]],
  embudo_periodos=[dict(periodo="1 al 10 dic · WhatsApp y landing", leads=747, resp=425, conv=263, agendas=15, asistieron=6, ventas=2, cash=3027, atribuible=6),
                   dict(periodo="11 al 18 dic · Instagram y pre-callings", leads=1461, resp=780, conv=391, agendas=21, asistieron=11, ventas=5, cash=7561, atribuible=48)],
  contenido=contenido, angulos=angulos, fuera_matriz=fuera_matriz, piezas_dic=len(piezas),
  origen_ventas=[["Reel orgánico \"Broker\"", 1, 4000], ["Anuncios", 2, 4500], ["DM / WhatsApp orgánico sin pieza", 2, 1561], ["Carlos IA (correo de diagnóstico)", 1, 500], ["Cold calling", 1, 27]],
  recorrido=recorrido, kpis=kpis, setters=setters, pre=pre_tot, objeciones=objeciones.most_common(),
  ventas=SV, marketing=marketing)
with open(os.path.join(ROOT, "tracker", "data.js"), "w", encoding="utf-8") as f:
    f.write("// Generado por scripts/build_tracker_data.py. No editar a mano.\nwindow.DATA = ")
    json.dump(DATA, f, ensure_ascii=False, indent=1)
    f.write(";\n")
print("ok", kpis, pre_tot)
