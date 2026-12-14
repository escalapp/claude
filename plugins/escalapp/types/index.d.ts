/**
 * Lo que el panel «Hoy» deja en `$.state`, que puede leer cualquier plugin: SOLO el estado y una cifra, nunca nombres ni
 * motivos de clientes (esos viven en la memoria del propio módulo y se olvidan al cerrar la sesión).
 */
export type Hoy = {
  estado: 'cargando' | 'listo' | 'sin-conexion' | 'error'
  /** Cuántos necesitan algo (para la banda), o null si no se sabe. */
  vigilar: number | null
  /** Con `mi_jornada` (app y Claude conectados): las cosas por hacer hoy, el MISMO número del Inicio. null = no se sabe. */
  cosas: number | null
  /** «08:05»: cuándo se leyó. */
  hora: string | null
  aviso: string | null
  /** Sube en cada lectura: redibuja el panel con lo que el módulo tiene en memoria. */
  rev: number
}

declare module 'claude-code' {
  interface PluginState {
    escalapp: { hoy: Shaped<Hoy>; abierto: boolean }
  }
}
