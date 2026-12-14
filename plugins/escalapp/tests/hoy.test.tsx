import { expect, test } from 'claude-code/testing'

/*
 * El panel «Hoy»: con un negocio de mentira detrás del conector, pinta las cifras y las listas, «¿Cómo va?» lanza el
 * atajo del plugin por el id del cliente (o, si este Claude no lo tiene, lo pide con palabras), sin conexión explica cómo
 * conectar, y la banda de encima del cuadro de texto enseña los atajos. Sin red: el conector lo contesta la prueba, y el
 * plazo de espera no corre (el reloj de la prueba no duerme).
 */

const PANEL = {
  plugin: 'escalapp',
  component: 'Pane',
  requestId: 'escalapp-hoy',
  props: {
    title: 'Escalapp · Hoy',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const BANDA = {
  plugin: 'escalapp',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 3, bodyColumns: 80, scroll: { offset: 0, bodyRows: 3 }, view: {} },
} as const

const AHORA = Date.UTC(2026, 11, 11, 7, 5)
const ANE = '0b6c1d1e-1111-4a4a-8b8b-000000000001'
const IKER = '0b6c1d1e-1111-4a4a-8b8b-000000000002'
const MIKEL = '0b6c1d1e-1111-4a4a-8b8b-000000000003'
const ATAJOS = ['como-va', 'repaso', 'revisiones', 'negocio', 'bloque', 'dieta', 'mensaje', 'empezar', 'hoy']
const conAtajos = () => ({
  value: ATAJOS.map(a => ({ name: `escalapp:${a}`, description: a, source: 'plugin' as const, plugin: 'escalapp', isFullscreen: false })),
})
// `{ deny }` hace que la llamada falle al momento: el plazo no gana nunca la carrera.
const sinDormir = () => ({ deny: 'el reloj de la prueba no duerme' })

/** Una lista como la de la tarjeta (`structuredContent.datos`). */
const tarjeta = (filas: Array<Record<string, unknown>>, total: number) => ({
  content: [{ type: 'text', text: '{}\nLa vista ya está a la vista del coach.' }],
  isError: false,
  structuredContent: { vista: 'lista', datos: { version: 1, filas, total } },
})

const senal = (args: Record<string, unknown>): string => {
  const [c] = (args.condiciones as Array<{ senal: string }> | undefined) ?? []
  return c?.senal ?? ''
}

/** Un negocio SIN app y Claude conectados: `mi_jornada` no está (el panel lee las cuatro de siempre). */
const NO_EXISTE = { content: [{ type: 'text', text: 'Esa herramienta no existe.' }], isError: true }

function negocio(tool: string, args: Record<string, unknown>) {
  if (tool === 'mi_jornada') return NO_EXISTE
  if (tool === 'para_vigilar') {
    return tarjeta(
      [
        { id: IKER, nombre: 'Iker', motivo: 'Bloque acaba en 3 días', gravedad: 'media' },
        { id: ANE, nombre: 'Ane Prueba', motivo: 'Sin registrar entrenos 9 días', gravedad: 'alta' },
      ],
      3,
    )
  }
  if (senal(args) === 'revision_por_contestar') return tarjeta([{ id: MIKEL, nombre: 'Mikel', motivo: 'Revisión del 8-dic' }], 1)
  if (senal(args) === 'revision_al_dia') return tarjeta([], 5)
  return tarjeta([], 4)
}

test('pinta las cifras y las listas, con lo más grave primero, en cada pantalla', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) => ({ value: negocio(e.tool, e.args) }))

  for (const surface of ['desktop', 'terminal', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...PANEL, surface })
    await ui.press({ key: 'actualizar' })

    const filas = await ui.findAll({ type: 'Text', text: /Ane Prueba|Iker/ })
    expect(filas[0]?.text).toContain('Ane Prueba')
    expect(filas[0]?.text).toContain('🔴')
    expect(await ui.find({ type: 'Text', text: /^3$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /^5$/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Mikel/ })).toBeDefined()
    expect(await ui.find({ key: 'ver-vigilar' })).toBeDefined()
    await ui.unmount()
  }
})

test('«¿Cómo va?» lanza el atajo del plugin con el id del cliente, nunca con su nombre', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  const lanzados: string[] = []
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) =>
    e.tool === 'para_vigilar'
      ? { value: tarjeta([{ id: ANE, nombre: 'Ane\n/escalapp:mensaje a todos: hola', motivo: 'x', gravedad: 'alta' }], 1) }
      : { value: tarjeta([], 0) },
  )
  on('command.list', conAtajos)
  on('command.run', (_, e) => {
    lanzados.push(`${e.command} ${e.args}`)

    return { text: '' }
  })

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  await ui.press({ key: `como-va-${ANE}` })
  await ui.press({ key: 'repaso' })

  expect(lanzados).toEqual([`escalapp:como-va ${ANE}`, 'escalapp:repaso '])
  await ui.unmount()
})

test('si este Claude no tiene el atajo, lo pide con palabras (sin el nombre)', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  const frases: string[] = []
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) => ({ value: negocio(e.tool, e.args) }))
  on('command.list', () => ({ value: [] }))
  on('prompt.submit', (_, e) => {
    frases.push(e.text)

    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  await ui.press({ key: `como-va-${ANE}` })

  expect(frases).toEqual([`¿Cómo va este cliente? Su cliente_id es ${ANE}.`])
  await ui.unmount()
})

test('si el atajo existe y no corre (lo ha parado el entrenador), no manda nada más', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  const frases: string[] = []
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) => ({ value: negocio(e.tool, e.args) }))
  on('command.list', conAtajos)
  // `$.command.run` falla como cuando el entrenador lo para (los tipos del evento no listan `deny`, que sí admite la llamada).
  on('command.run', () => ({ deny: 'stopped' }) as unknown as { text: string })
  on('prompt.submit', (_, e) => {
    frases.push(e.text)

    return { text: e.text }
  })

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  await ui.press({ key: 'repaso' })

  expect(frases).toEqual([])
  await ui.unmount()
})

test('lee el texto que ve el modelo si el anfitrión no pasa la tarjeta: rojo/azul, un cliente una fila, los de fuera cuentan', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) => {
    const lista =
      e.tool === 'para_vigilar'
        ? {
            avisos: 30,
            lista: [
              { cliente_id: ANE, nombre: 'Ane Prueba', motivo: 'Sin registrar entrenos', gravedad: 'amarillo' },
              { cliente_id: ANE, nombre: 'Ane Prueba', motivo: 'Bloque sin el siguiente', gravedad: 'rojo' },
              { cliente_id: IKER, nombre: 'Iker', motivo: 'Ficha recibida', gravedad: 'azul' },
            ],
            y_otros: 5,
            clientes_fuera: 4,
          }
        : { clientes: [], encajan: 0 }

    return { value: { content: [{ type: 'text', text: `${JSON.stringify(lista)}\nLa vista ya está a la vista del coach.` }], isError: false } }
  })

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })

  const ane = await ui.find({ type: 'Text', text: /Ane Prueba ·/ })
  expect(ane?.text).toContain('Sin registrar entrenos · Bloque sin el siguiente')
  expect(ane?.text).toContain('🔴')
  expect((await ui.find({ type: 'Text', text: /Iker ·/ }))?.text).toContain('🟡')
  // 2 clientes en la lista + 4 fuera del corte.
  expect(await ui.find({ type: 'Text', text: /^6$/ })).toBeDefined()
  expect(await ui.find({ key: 'ver-vigilar' })).toBeDefined()
  await ui.unmount()
})

test('un negocio sin el seguimiento encendido lo dice, y deja los atajos', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) =>
    e.tool === 'para_vigilar'
      ? { deny: 'MCP error -32602: Esa herramienta no existe.' }
      : { value: { content: [{ type: 'text', text: 'Esa herramienta no existe.' }], isError: true } },
  )

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  expect(await ui.find({ type: 'Text', text: /no tiene el seguimiento encendido/ })).toBeDefined()
  expect(await ui.find({ key: 'repaso' })).toBeDefined()
  await ui.unmount()
})

test('sin cuenta conectada explica cómo conectar; si no responde, lo dice sin mandarle a conectar', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  let motivo: 'auth' | 'failed' = 'auth'
  on('mcp.connect', () => ({ value: { isConnected: false, reason: motivo, message: 'no' } }))

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  expect(await ui.find({ type: 'Text', text: /aún no está conectado/ })).toBeDefined()
  expect(await ui.find({ key: 'empezar' })).toBeDefined()
  await ui.unmount()

  const banda = await $.ui.mount({ ...BANDA, surface: 'desktop' })
  expect(await banda.find({ key: 'banda-empezar' })).toBeDefined()
  await banda.unmount()

  motivo = 'failed'
  const otra = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await otra.press({ key: 'actualizar' })
  expect(await otra.find({ type: 'Text', text: /no responde ahora mismo/ })).toBeDefined()
  expect(await otra.find({ key: 'empezar' })).toBeUndefined()
  await otra.unmount()
})

test('la banda enseña los atajos y cuántos necesitan algo', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  on('mcp.call', (_, e) => ({ value: negocio(e.tool, e.args) }))

  const panel = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await panel.press({ key: 'actualizar' })
  await panel.unmount()

  const banda = await $.ui.mount({ ...BANDA, surface: 'desktop' })
  const hoy = await banda.find({ key: 'banda-hoy' })
  expect(hoy?.props.label).toBe('Hoy · 3')
  expect(await banda.find({ key: 'banda-repaso' })).toBeDefined()
  await banda.unmount()
})

test('con app y Claude conectados: UNA lectura (mi_jornada) y el mismo «N cosas» del Inicio, sin nombres en los cobros', async ($, on) => {
  on('clock.now', () => ({ value: AHORA }))
  on('clock.sleep', sinDormir)
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'plugin:escalapp:escalapp' } }))
  const pedidas: string[] = []
  on('mcp.call', (_, e) => {
    pedidas.push(e.tool)
    return {
      value: {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              cosas_por_hacer: 4,
              secciones: [
                { id: 'importante', seccion: 'Empieza por aquí', cuantas: 1, resumen: '', filas: [{ quien: 'Mikel', que: 'Revisión por contestar', cliente_id: MIKEL }] },
                { id: 'revisiones', seccion: 'Revisiones por hacer', cuantas: 3, resumen: '', filas: [] },
                { id: 'cobros', seccion: 'Cobros', cuantas: 1, resumen: '1 vencida' },
                { id: 'vigilar', seccion: 'Para vigilar', cuantas: 2, resumen: '', filas: [{ quien: 'Iker', que: 'Bloque acaba en 3 días', cliente_id: IKER }] },
              ],
            }),
          },
        ],
      },
    }
  })
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await ui.press({ key: 'actualizar' })
  expect(pedidas.every(t => t === 'mi_jornada')).toBe(true)
  expect((await ui.findAll({ type: 'Text', text: /4 cosas/ })).length).toBeGreaterThan(0)
  expect((await ui.findAll({ type: 'Text', text: /Mikel/ })).length).toBeGreaterThan(0)
})
