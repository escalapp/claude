import { atom, read, update } from 'claude-code'
import type { EngineInterface, McpToolResult, Register } from 'claude-code'

import type { Hoy } from '../types'

/*
 * El panel «Hoy» de Escalapp: al lado del chat, lo que el entrenador mira al empezar (quién necesita algo, revisiones, a
 * quién le toca revisión, quién no entrena) y botones a los atajos del plugin. Lee el conector del propio plugin con
 * `$.mcp.call`: sin modelo y sin gastar nada; lo que lee NO llega al modelo ni al disco. Los nombres y motivos viven en
 * la memoria de este módulo (`$.state` lo puede leer cualquier plugin: ahí solo el estado y una cifra). Solo herramientas
 * de lectura; nada sale a ningún cliente desde aquí. Encima del cuadro de texto, una banda con los atajos cuando el panel
 * está cerrado.
 */

const PANEL = 'escalapp-hoy'
const TITULO = 'Escalapp · Hoy'
const SERVIDOR = 'escalapp'
/** Lo que espera a Escalapp antes de dar una lectura por fallida (un servidor caído puede no contestar nunca). */
const PLAZO_MS = 10_000

type Gravedad = 'alta' | 'media' | 'baja'
type Fila = { id: string; nombre: string; motivo: string; gravedad: Gravedad | null }
type Lista = { filas: Fila[]; total: number }
/** Una lista, o por qué no está: `apagada` (su negocio no tiene esa herramienta) o `fallo` (no ha contestado bien). */
type Resultado = Lista | 'apagada' | 'fallo'
type Listas = { vigilar: Resultado; porContestar: Resultado; tocaRevision: Resultado; sinEntrenar: Resultado; jornada?: Jornada }
/** Una sección de `mi_jornada` (lo mismo que «Tu jornada» del Inicio). */
type SeccionHoy = { id: string; titulo: string; cuantas: number | null; resumen: string; filas: Fila[] }
/** `mi_jornada` (app y Claude conectados): las cosas por hacer hoy, contadas igual que el Inicio del panel. */
type Jornada = { cosas: number; secciones: SeccionHoy[] }

const VACIO: Hoy = { estado: 'cargando', vigilar: null, cosas: null, hora: null, aviso: null, rev: 0 }
// Cambia la marca si cambian los campos de Hoy: rechaza lo que guardó una versión anterior (sobrevive a una recarga).
const hoy = atom({ plugin: 'escalapp', key: 'hoy' } as const, VACIO, { shape: 'hoy-3' })
const abierto = atom({ plugin: 'escalapp', key: 'abierto' } as const, false)

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const PUNTO: Record<Gravedad, string> = { alta: '🔴', media: '🟠', baja: '🟡' }
const ORDEN: Record<Gravedad, number> = { alta: 0, media: 1, baja: 2 }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const obj = (x: unknown): Record<string, unknown> | null =>
  x !== null && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : null
const str = (x: unknown): string => (typeof x === 'string' ? x.trim() : '')
const num = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)
const dos = (n: number) => String(n).padStart(2, '0')
const esLista = (r: Resultado | undefined): r is Lista => typeof r === 'object' && r !== null

/** La de la tarjeta (alta, media, baja) o la de «Para vigilar» tal cual (rojo, amarillo, azul). */
function gravedad(x: unknown): Gravedad | null {
  if (x === 'alta' || x === 'rojo') return 'alta'
  if (x === 'media' || x === 'amarillo') return 'media'
  if (x === 'baja' || x === 'azul') return 'baja'
  return null
}

function primerTexto(r: McpToolResult): string {
  for (const b of r.content) if (b.type === 'text' && typeof b.text === 'string') return b.text
  return ''
}

/**
 * La lista de una herramienta de Escalapp (`para_vigilar`, `quien_encaja`): la de la tarjeta (`structuredContent.datos`)
 * y, si el anfitrión no la pasa, el JSON que lee el modelo (la primera línea del texto). null si no se puede leer.
 */
export function leerLista(r: McpToolResult): Lista | null {
  if (r.isError) return null
  const datos = obj(obj(r.structuredContent)?.datos)
  let crudas: unknown[] | null = null
  let total: number | null = null
  let fuera = 0
  if (datos && Array.isArray(datos.filas)) {
    crudas = datos.filas
    total = num(datos.total)
  } else {
    let o: Record<string, unknown> | null = null
    try {
      o = obj(JSON.parse(primerTexto(r).split('\n')[0] ?? ''))
    } catch {
      return null
    }
    if (!o) return null
    crudas = Array.isArray(o.lista) ? o.lista : Array.isArray(o.clientes) ? o.clientes : null
    // `quien_encaja` dice cuántos encajan; `para_vigilar`, cuántos clientes se quedan fuera del corte.
    total = num(o.encajan)
    fuera = Math.max(0, Math.round(num(o.clientes_fuera) ?? 0))
  }
  if (!crudas) return null
  // Un cliente, una fila (`para_vigilar` trae un aviso por fila): sus motivos juntos y la gravedad más alta.
  const porId = new Map<string, Fila>()
  for (const x of crudas.map(obj)) {
    const id = (str(x?.id) || str(x?.cliente_id)).toLowerCase()
    if (!x || !UUID.test(id)) continue
    const motivo = str(x.motivo) || str(x.por_que)
    const g = gravedad(x.gravedad)
    const antes = porId.get(id)
    if (!antes) {
      porId.set(id, { id, nombre: str(x.nombre) || 'Cliente', motivo, gravedad: g })
      continue
    }
    porId.set(id, {
      ...antes,
      motivo: motivo && !antes.motivo.includes(motivo) ? `${antes.motivo} · ${motivo}` : antes.motivo,
      gravedad: g && (!antes.gravedad || ORDEN[g] < ORDEN[antes.gravedad]) ? g : antes.gravedad,
    })
  }
  const filas = [...porId.values()].sort((a, b) => (a.gravedad ? ORDEN[a.gravedad] : 3) - (b.gravedad ? ORDEN[b.gravedad] : 3))
  return { filas, total: Math.max(total ?? filas.length + fuera, filas.length) }
}

/**
 * `mi_jornada`: el JSON que lee el modelo, con el MISMO «N cosas» del Inicio y cada sección con su número. null si no se
 * puede leer. Los cobros llegan sin nombres (así los da el conector).
 */
export function leerJornada(r: McpToolResult): Jornada | null {
  if (r.isError) return null
  let o: Record<string, unknown> | null = null
  try {
    o = obj(JSON.parse(primerTexto(r)))
  } catch {
    return null
  }
  const cosas = num(o?.cosas_por_hacer)
  if (!o || cosas === null || !Array.isArray(o.secciones)) return null
  const secciones = o.secciones.flatMap((x): SeccionHoy[] => {
    const s = obj(x)
    if (!s || !str(s.id)) return []
    const filas = (Array.isArray(s.filas) ? s.filas : []).flatMap((y, i): Fila[] => {
      const f = obj(y)
      if (!f) return []
      const id = str(f.cliente_id).toLowerCase()
      return [{ id: UUID.test(id) ? id : `${str(s.id)}-${i}`, nombre: str(f.quien) || 'Cliente', motivo: str(f.que), gravedad: null }]
    })
    return [{ id: str(s.id), titulo: str(s.seccion), cuantas: num(s.cuantas), resumen: str(s.resumen), filas }]
  })
  return { cosas, secciones }
}

function fecha(ms: number): { dia: string; hora: string } {
  const d = new Date(ms)
  return { dia: `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`, hora: `${dos(d.getHours())}:${dos(d.getMinutes())}` }
}

/** Lo que tarde `p`, como mucho PLAZO_MS. Si el reloj no está (una prueba), espera a `p` sin plazo. */
async function conPlazo<T>($: EngineInterface, p: Promise<T>): Promise<T | 'plazo'> {
  // El plazo se corta en cuanto contesta: un sueño colgado seguiría gastando el tiempo del gancho.
  const fin = new AbortController()
  const plazo = $.clock.sleep(PLAZO_MS, { signal: fin.signal }).then(
    () => 'plazo' as const,
    () => new Promise<never>(() => undefined),
  )
  try {
    return await Promise.race([p, plazo])
  } finally {
    fin.abort()
  }
}

/** UNA lectura del conector, con plazo: su resultado, o por qué no está (`apagada` en su negocio, o `fallo`). */
async function llamar($: EngineInterface, servidor: string, tool: string, args: Record<string, unknown>): Promise<McpToolResult | 'apagada' | 'fallo'> {
  try {
    const r = await conPlazo($, $.mcp.call(servidor, tool, args))
    if (r === 'plazo') return 'fallo'
    if (r.isError) return /no existe|no está activado/i.test(primerTexto(r)) ? 'apagada' : 'fallo'
    return r
  } catch (err) {
    // El servidor contesta «Esa herramienta no existe.» a una herramienta que su negocio no tiene encendida.
    return /no existe/i.test(err instanceof Error ? err.message : String(err)) ? 'apagada' : 'fallo'
  }
}

async function pedir($: EngineInterface, servidor: string, tool: string, args: Record<string, unknown>): Promise<Resultado> {
  const r = await llamar($, servidor, tool, args)
  return typeof r === 'string' ? r : (leerLista(r) ?? 'fallo')
}

async function pedirJornada($: EngineInterface, servidor: string, tool: 'mi_jornada'): Promise<Jornada | 'apagada' | 'fallo'> {
  const r = await llamar($, servidor, tool, {})
  return typeof r === 'string' ? r : (leerJornada(r) ?? 'fallo')
}

/**
 * Lanza un atajo del plugin como si lo escribiera el entrenador. Si este Claude no lo tiene, se lo pide con palabras;
 * si lo tiene y no corre (lo ha parado él, o el turno está ocupado), no hace nada más: nunca repite lo que paró.
 */
async function lanzar($: EngineInterface, comando: string, args: string, frase: string): Promise<void> {
  const nombre = `escalapp:${comando}`
  let hay = false
  try {
    hay = (await $.command.list()).some(c => c.name === nombre)
  } catch {
    hay = false
  }
  if (!hay) {
    await $.prompt.submit({ text: frase }).catch(() => undefined)
    return
  }
  await $.command.run({ command: nombre, args }).catch(() => undefined)
}

/** «¿Cómo va?» de un cliente: por su id (lo escribe el código), nunca por el nombre, que puede escribir el propio cliente. */
function comoVa($: EngineInterface, id: string): Promise<void> {
  if (!UUID.test(id)) return Promise.resolve()
  return lanzar($, 'como-va', id, `¿Cómo va este cliente? Su cliente_id es ${id}.`)
}

// La memoria del panel: nombres y motivos, solo aquí (se olvidan al recargar el módulo o cerrar la sesión).
let listas: Listas | null = null
// Una lectura cada vez (el botón «Actualizar» y la apertura a la vez no la repiten).
let cargando = false
// El panel se abre solo una vez por sesión (al empezar o cuando se conecta la pantalla).
let yaAbierto = false

async function cargar($: EngineInterface): Promise<void> {
  if (cargando) return
  cargando = true
  try {
    await update($, hoy, (antes): Hoy => ({ ...antes, estado: 'cargando' }))
    const c = await conPlazo($, $.mcp.connect(SERVIDOR))
    if (c === 'plazo' || !c.isConnected) {
      // Sin cuenta conectada (o desactivado) lo arregla el entrenador; lo demás es que ahora no responde.
      const suyo = c !== 'plazo' && (c.reason === 'auth' || c.reason === 'unlisted' || c.reason === 'disabled' || c.reason === 'unapproved')
      listas = null
      await update($, hoy, (antes): Hoy => ({
        ...antes,
        estado: suyo ? 'sin-conexion' : 'error',
        vigilar: null,
        aviso: suyo ? null : 'Escalapp no responde ahora mismo. Prueba «Actualizar» dentro de un momento.',
        rev: antes.rev + 1,
      }))
      return
    }
    // App y Claude conectados: UNA lectura (`mi_jornada`) con lo mismo que cuenta el Inicio del panel. Si su negocio no la
    // tiene, las cuatro de siempre.
    const jornada = await pedirJornada($, c.server, 'mi_jornada')
    if (typeof jornada === 'object') {
      const vigilarJ = jornada.secciones.find(x => x.id === 'vigilar')
      listas = { vigilar: 'apagada', porContestar: 'apagada', tocaRevision: 'apagada', sinEntrenar: 'apagada', jornada }
      const { hora } = fecha(await $.clock.now())
      await update($, hoy, (antes): Hoy => ({
        estado: 'listo',
        vigilar: vigilarJ?.cuantas ?? null,
        cosas: jornada.cosas,
        hora,
        aviso: null,
        rev: antes.rev + 1,
      }))
      return
    }
    const [vigilar, porContestar, tocaRevision, sinEntrenar] = await Promise.all([
      pedir($, c.server, 'para_vigilar', {}),
      pedir($, c.server, 'quien_encaja', { condiciones: [{ senal: 'revision_por_contestar', op: '>=', valor: 0 }] }),
      pedir($, c.server, 'quien_encaja', { condiciones: [{ senal: 'revision_al_dia', op: '=', valor: false }] }),
      pedir($, c.server, 'quien_encaja', { condiciones: [{ senal: 'dias_sin_entrenar', op: '>=', valor: 7 }] }),
    ])
    listas = { vigilar, porContestar, tocaRevision, sinEntrenar }
    const todoFallo = [vigilar, porContestar, tocaRevision, sinEntrenar].every(x => x === 'fallo')
    const { hora } = fecha(await $.clock.now())
    await update($, hoy, (antes): Hoy => ({
      estado: todoFallo ? 'error' : 'listo',
      vigilar: esLista(vigilar) ? vigilar.total : null,
      cosas: null,
      hora,
      aviso: todoFallo ? 'Escalapp no ha contestado. Prueba «Actualizar» dentro de un momento.' : null,
      rev: antes.rev + 1,
    }))
  } catch {
    await update($, hoy, (antes): Hoy => ({
      ...antes,
      estado: 'error',
      aviso: 'No he podido leer Escalapp. Prueba «Actualizar» dentro de un momento.',
      rev: antes.rev + 1,
    })).catch(() => undefined)
  } finally {
    cargando = false
  }
}

/** Si el panel está a la vista, según la pantalla (no según lo que contestó la primera apertura). */
async function sincronizar($: EngineInterface): Promise<void> {
  const panes = await $.ui.panes()
  const visto = panes.some(p => p.id === PANEL && p.isShown)
  // Solo si cambia: escribir lo mismo redibujaría el panel, y el panel vuelve a pedir esto al dibujarse.
  if ((await read($, abierto)) !== visto) await update($, abierto, () => visto)
}

async function abrir($: EngineInterface): Promise<void> {
  await $.ui.open({ id: PANEL, title: TITULO })
  await sincronizar($)
  await cargar($)
}

async function abrirUnaVez($: EngineInterface): Promise<void> {
  if (yaAbierto) return sincronizar($)
  yaAbierto = true
  return abrir($)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // En el terminal hay alguien desde el principio; las tareas programadas (sin pantalla) ni abren ni leen.
    if (e.isInteractive) void abrirUnaVez($).catch(() => undefined)

    return next(e)
  })

  // Claude escritorio (pestaña Code) y VS Code se conectan después: el panel se abre cuando llega la pantalla.
  on('session.attach', async ($, e, next) => {
    const r = await next(e)
    void abrirUnaVez($).catch(() => undefined)

    return r
  })

  // `/escalapp:hoy` abre (o refresca) el panel y sigue: el atajo también contesta en el chat.
  on('command.run', { command: 'escalapp:hoy' }, async ($, e, next) => {
    void abrir($).catch(() => undefined)

    return next(e)
  })

  on('ui.close', async ($, e, next) => {
    if (e.id === PANEL) await update($, abierto, () => false).catch(() => undefined)

    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANEL }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const v = await read($, hoy)
    const l = listas

    if (e.props.placement === 'widget') {
      if (v.estado === 'listo' && v.cosas !== null) return <Text>{v.cosas === 1 ? '1 cosa hoy' : `${v.cosas} cosas hoy`}</Text>
      return <Text>{v.estado === 'listo' && v.vigilar !== null ? `${v.vigilar} necesitan algo` : 'Escalapp · Hoy'}</Text>
    }

    // Si el panel se dibuja y la banda cree que está cerrado (se abrió estrecho y luego cupo), se corrige fuera del dibujo.
    if (!(await read($, abierto))) {
      try {
        $.clock.after(0, () => void sincronizar($).catch(() => undefined))
      } catch {
        // Sin reloj (una prueba): la banda se queda como está.
      }
    }

    const { dia } = fecha(await $.clock.now())
    const cabecera = (
      <Box flexDirection="row" justifyContent="space-between" alignItems="center">
        <Text bold size="heading">
          Hoy · {dia}
        </Text>
        <Button key="actualizar" label="Actualizar" variant="secondary" onPress={() => cargar($)} />
      </Box>
    )

    if (v.estado === 'sin-conexion') {
      return (
        <Box flexDirection="column" gap="sm">
          {cabecera}
          <Text>Escalapp aún no está conectado a este Claude.</Text>
          <Text dimColor>Personalizar → Plugins → Escalapp → Conectores → Conectar. Entra con tu cuenta de entrenador y pulsa Permitir.</Text>
          <Box flexDirection="row" gap="sm" flexWrap="wrap">
            <Button key="reintentar" label="Ya está, actualizar" variant="primary" onPress={() => cargar($)} />
            <Button key="empezar" label="Ayúdame a conectar" onPress={() => lanzar($, 'empezar', '', 'Ayúdame a conectar Escalapp.')} />
          </Box>
        </Box>
      )
    }

    if (v.estado === 'error') {
      return (
        <Box flexDirection="column" gap="sm">
          {cabecera}
          <Text>{v.aviso ?? 'No he podido leer Escalapp.'}</Text>
        </Box>
      )
    }

    if (!l) {
      return (
        <Box flexDirection="column" gap="sm">
          {cabecera}
          <Text dimColor>{v.estado === 'cargando' ? 'Leyendo tu negocio…' : 'Pulsa «Actualizar» para ver lo de hoy.'}</Text>
        </Box>
      )
    }

    const fila = (f: Fila) => (
      <Box key={`fila-${f.id}`} flexDirection="row" justifyContent="space-between" alignItems="center" gap="sm">
        <Text wrap="truncate-end">
          {f.gravedad ? `${PUNTO[f.gravedad]} ` : ''}
          <Text bold>{f.nombre}</Text>
          {f.motivo ? ` · ${f.motivo}` : ''}
        </Text>
        {UUID.test(f.id) ? <Button key={`como-va-${f.id}`} label="¿Cómo va?" plain onPress={() => comoVa($, f.id)} /> : null}
      </Box>
    )

    if (l.jornada) {
      // Lo MISMO que «Tu jornada» del Inicio: su «N cosas», cada bandeja con su número y lo que más pesa hoy.
      const j = l.jornada
      const bandejas = j.secciones.filter(x => x.id !== 'importante' && x.cuantas !== 0)
      const empieza = j.secciones.find(x => x.id === 'importante')?.filas.slice(0, 3) ?? []
      const vigilarJ = j.secciones.find(x => x.id === 'vigilar')
      return (
        <Box flexDirection="column" gap="md">
          {cabecera}
          <Box flexDirection="column">
            <Text bold size="title" tabular>
              {j.cosas === 1 ? '1 cosa' : `${j.cosas} cosas`}
            </Text>
            <Text dimColor size="caption">
              por hacer hoy (lo mismo que tu Inicio)
            </Text>
          </Box>
          {bandejas.length ? (
            <Box flexDirection="row" gap="lg" flexWrap="wrap">
              {bandejas.map(b => (
                <Box key={`bandeja-${b.id}`} flexDirection="column">
                  <Text bold tabular>
                    {b.cuantas === null ? '–' : String(b.cuantas)}
                  </Text>
                  <Text dimColor size="caption">
                    {b.titulo}
                  </Text>
                </Box>
              ))}
            </Box>
          ) : (
            <Text>Todo al día.</Text>
          )}
          {empieza.length > 0 && (
            <Box flexDirection="column" gap="xs">
              <Text bold>Empieza por aquí</Text>
              {empieza.map(fila)}
            </Box>
          )}
          {vigilarJ && vigilarJ.filas.length > 0 && (
            <Box flexDirection="column" gap="xs">
              <Text bold>Para vigilar</Text>
              {vigilarJ.filas.slice(0, 6).map(fila)}
            </Box>
          )}
          <Box flexDirection="column" gap="xs">
            <Text bold>Atajos</Text>
            <Box flexDirection="row" gap="sm" flexWrap="wrap">
              <Button key="repaso" label="Repasar la semana" variant="primary" onPress={() => lanzar($, 'repaso', '', 'Hazme el repaso de la semana.')} />
              <Button key="revisiones" label="Revisiones" onPress={() => lanzar($, 'revisiones', '', '¿Qué revisiones tengo por contestar y a quién le toca?')} />
              <Button key="negocio" label="Mi negocio" onPress={() => lanzar($, 'negocio', '', '¿Cómo va mi negocio este mes?')} />
              <Button key="bloque" label="Bloque nuevo" onPress={() => lanzar($, 'bloque', '', 'Quiero preparar un bloque nuevo.')} />
              <Button key="dieta" label="Dieta" onPress={() => lanzar($, 'dieta', '', 'Quiero retocar una dieta.')} />
              <Button key="mensaje" label="Mensaje a varios" onPress={() => lanzar($, 'mensaje', '', 'Quiero escribir a varios clientes.')} />
            </Box>
          </Box>
          <Text dimColor size="caption">
            {v.estado === 'cargando' ? 'Actualizando…' : `Leído a las ${v.hora ?? '--:--'}`} · solo lee, no cambia nada
          </Text>
        </Box>
      )
    }

    const cifra = (r: Resultado) => (esLista(r) ? String(r.total) : '–')
    const cifras: Array<[string, string]> = [
      ['necesitan algo', cifra(l.vigilar)],
      ['revisiones por contestar', cifra(l.porContestar)],
      ['les toca revisión', cifra(l.tocaRevision)],
      ['7+ días sin entrenar', cifra(l.sinEntrenar)],
    ]
    const todoApagado = [l.vigilar, l.porContestar, l.tocaRevision, l.sinEntrenar].every(x => x === 'apagada')
    const vigilar = esLista(l.vigilar) ? l.vigilar.filas.slice(0, 6) : []
    const contestar = esLista(l.porContestar) ? l.porContestar.filas.slice(0, 4) : []

    return (
      <Box flexDirection="column" gap="md">
        {cabecera}

        {todoApagado ? (
          <Text>Tu negocio aún no tiene el seguimiento encendido en Claude. Los atajos de abajo funcionan igual.</Text>
        ) : (
          <Box flexDirection="column" gap="md">
            <Box flexDirection="row" gap="lg" flexWrap="wrap">
              {cifras.map(([etiqueta, n]) => (
                <Box key={`cifra-${etiqueta}`} flexDirection="column">
                  <Text bold size="title" tabular>
                    {n}
                  </Text>
                  <Text dimColor size="caption">
                    {etiqueta}
                  </Text>
                </Box>
              ))}
            </Box>

            <Box flexDirection="column" gap="xs">
              <Text bold>Necesitan algo</Text>
              {l.vigilar === 'apagada' && <Text dimColor>Esta lista no está encendida en tu negocio.</Text>}
              {l.vigilar === 'fallo' && <Text dimColor>No he podido leer esta lista. Prueba «Actualizar».</Text>}
              {esLista(l.vigilar) && vigilar.length === 0 && <Text dimColor>Nadie necesita nada hoy.</Text>}
              {vigilar.map(fila)}
              {esLista(l.vigilar) && l.vigilar.total > vigilar.length && (
                <Button
                  key="ver-vigilar"
                  label={`Ver los ${l.vigilar.total}`}
                  plain
                  onPress={() => $.prompt.submit({ text: 'Enséñame la lista «Para vigilar» entera.' })}
                />
              )}
            </Box>

            {contestar.length > 0 && (
              <Box flexDirection="column" gap="xs">
                <Text bold>Revisiones por contestar</Text>
                {contestar.map(fila)}
                <Button
                  key="ver-revisiones"
                  label="Ver las revisiones"
                  plain
                  onPress={() => lanzar($, 'revisiones', '', '¿Qué revisiones tengo por contestar y a quién le toca?')}
                />
              </Box>
            )}
          </Box>
        )}

        <Box flexDirection="column" gap="xs">
          <Text bold>Atajos</Text>
          <Box flexDirection="row" gap="sm" flexWrap="wrap">
            <Button key="repaso" label="Repasar la semana" variant="primary" onPress={() => lanzar($, 'repaso', '', 'Hazme el repaso de la semana.')} />
            <Button key="revisiones" label="Revisiones" onPress={() => lanzar($, 'revisiones', '', '¿Qué revisiones tengo por contestar y a quién le toca?')} />
            <Button key="negocio" label="Mi negocio" onPress={() => lanzar($, 'negocio', '', '¿Cómo va mi negocio este mes?')} />
            <Button key="bloque" label="Bloque nuevo" onPress={() => lanzar($, 'bloque', '', 'Quiero preparar un bloque nuevo.')} />
            <Button key="dieta" label="Dieta" onPress={() => lanzar($, 'dieta', '', 'Quiero retocar una dieta.')} />
            <Button key="mensaje" label="Mensaje a varios" onPress={() => lanzar($, 'mensaje', '', 'Quiero escribir a varios clientes.')} />
          </Box>
        </Box>

        <Text dimColor size="caption">
          {v.estado === 'cargando' ? 'Actualizando…' : `Leído a las ${v.hora ?? '--:--'}`} · solo lee, no cambia nada
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const v = await read($, hoy)
    if (e.props.hasSurvey || e.props.isCollapsed || (await read($, abierto))) return next(e)

    const { Box, Text, Button } = $.ui.resolve(e)
    if (v.estado === 'sin-conexion') {
      return (
        <Box flexDirection="row" gap="sm" alignItems="center">
          <Text dimColor>Escalapp sin conectar</Text>
          <Button key="banda-empezar" label="Conectar" plain onPress={() => lanzar($, 'empezar', '', 'Ayúdame a conectar Escalapp.')} />
        </Box>
      )
    }

    return (
      <Box flexDirection="row" gap="sm" alignItems="center" flexWrap="wrap">
        <Text dimColor>Escalapp</Text>
        <Button key="banda-hoy" label={v.cosas !== null ? `Hoy · ${v.cosas}` : v.vigilar ? `Hoy · ${v.vigilar}` : 'Hoy'} plain onPress={() => abrir($)} />
        <Button key="banda-repaso" label="Repasar" plain onPress={() => lanzar($, 'repaso', '', 'Hazme el repaso de la semana.')} />
        <Button key="banda-revisiones" label="Revisiones" plain onPress={() => lanzar($, 'revisiones', '', '¿Qué revisiones tengo por contestar y a quién le toca?')} />
        <Button key="banda-negocio" label="Negocio" plain onPress={() => lanzar($, 'negocio', '', '¿Cómo va mi negocio este mes?')} />
      </Box>
    )
  })
}
