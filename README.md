# Escalapp para Claude

Lleva tu negocio de entrenamiento hablando con Claude. Le dices «¿cómo va Ane?», «pásame a Escalapp lo que tengo de Leire en mi Drive» o «cámbiale a Iker la sentadilla por prensa», y Claude lo prepara en tu panel de Escalapp. **Nada le llega a un cliente hasta que tú lo apruebas.**

No hace falta que sepas nada de Claude ni de ordenadores. Esta guía te lleva de cero a tu primer «¿cómo va…?» en unos 15 minutos.

---

## Qué necesitas

- **Tu cuenta de Escalapp** (el correo y la contraseña de tu panel).
- **Claude de pago** (el plan Pro vale). Con el gratuito no se pueden conectar apps.
- **La app de Claude en tu ordenador** (Windows o Mac). En el móvil también funciona, pero las fotos de tus clientes solo se pueden pasar desde el ordenador.
- **Tu Google Drive**, si ahí tienes a tus clientes (formularios, hojas de medidas, bloques, dietas).

---

## Paso a paso (una sola vez)

> **¿Nunca has usado Claude?** Haz solo los pasos 1 y 2, abre una conversación nueva y pega el megaprompt [Empieza aquí](megaprompts/00-preparar-mi-claude.md): Claude te guía en todo lo demás, también en pasar a tus clientes.

### 1 · Crea tu cuenta de Claude

1. Entra en **claude.ai** y regístrate con tu correo.
2. Elige el plan **Pro** y paga con tu tarjeta.

### 2 · Instala la app de Claude en tu ordenador

1. Entra en **claude.ai/download**.
2. Descarga la de tu ordenador (Windows o Mac), ábrela y entra con tu cuenta.

### 3 · Conecta tu Google Drive

Solo si tienes a tus clientes en Drive.

1. En la app de Claude, abre **Ajustes → Conectores**.
2. Busca **Google Drive** y pulsa **Conectar**.
3. Entra con tu cuenta de Google y dale permiso para ver tus ficheros.

### 4 · Instala Escalapp en tu Claude

1. En la app de Claude, abre **Personalizar → Plugins**.
2. Pulsa **Añadir marketplace** y escribe: `escalapp/claude`
3. Instala **Escalapp**.

Las versiones nuevas te llegan solas.

### 5 · Conecta tu cuenta de Escalapp

1. Abre el plugin **Escalapp** → pestaña **Conectores** → **Conectar**.
2. Entra con el correo y la contraseña de tu panel de Escalapp.
3. Pulsa **Permitir**.

### 6 · Deja tu Claude preparado

En una conversación nueva, pega el megaprompt [Empieza aquí](megaprompts/00-preparar-mi-claude.md). Claude comprueba que todo está conectado, te presenta a tu mano derecha y su equipo, te pregunta cómo trabajas (un resumen cada mañana, al entrar o solo cuando lo pidas) y te deja tus instrucciones fijas y las notas fijadas de tus clientes. Ya está.

Si tienes prisa, escribe solo `/escalapp:empezar`: comprueba la conexión y te pregunta cómo quieres tu resumen.

---

## ¿Usas Claude en el móvil o en la web?

Allí no hay plugins, pero puedes conectar Escalapp igual (una sola vez):

1. **Ajustes → Conectores → Añadir conector personalizado.**
2. Nombre: `Escalapp`. Dirección: `https://escalapp.es/api/mcp`
3. Pulsa **Conectar** y entra con tu cuenta de Escalapp.

Después usa los **megaprompts** de abajo: los copias, los pegas y Claude te guía.

---

## Megaprompts: copia, pega y Claude te guía

Un megaprompt es un texto ya escrito que le explica a Claude qué quieres hacer y cómo guiarte, paso a paso. Lo copias, lo pegas en una conversación nueva, cambias lo que va entre corchetes (por ejemplo `[NOMBRE DEL CLIENTE]`) y pulsas Enviar.

| Quieres… | Megaprompt |
| :- | :- |
| Empezar de cero: tu Claude listo y tus clientes pasados, con Claude guiándote en todo | [Empieza aquí](megaprompts/00-preparar-mi-claude.md) |
| Pasar a Escalapp todo lo que tienes en tu Drive | [Migrar todo mi negocio](megaprompts/01-migrar-todo-mi-negocio.md) |
| Meterle a un cliente un Sheet, un Word o un Doc | [Meter este fichero a este cliente](megaprompts/02-meter-un-fichero.md) |
| Saber qué tienes hoy y a quién atender | [Repasar mis clientes de hoy](megaprompts/03-repasar-mis-clientes-de-hoy.md) |
| Montar el bloque que viene de un cliente | [Montar el bloque siguiente](megaprompts/04-montar-el-bloque-siguiente.md) |
| Cambiar la rutina que tiene ahora un cliente | [Cambiar su entreno](megaprompts/05-cambiar-su-entreno.md) |
| Cambiar su dieta | [Cambiar su dieta](megaprompts/06-cambiar-su-dieta.md) |
| Contestar las revisiones que te esperan | [Contestar mis revisiones](megaprompts/07-contestar-mis-revisiones.md) |
| Dar acceso a la app a tus clientes | [Invitar a mis clientes a la app](megaprompts/08-invitar-a-mis-clientes.md) |
| Escribir a uno o a varios clientes | [Escribir a mis clientes](megaprompts/09-escribir-a-mis-clientes.md) |
| Ver y apuntar el dinero del mes | [Mis cobros](megaprompts/10-mis-cobros.md) |
| Crear un ejercicio, un alimento, una receta o una rutina tuya | [Crear en mi biblioteca](megaprompts/11-crear-en-mi-biblioteca.md) |

Si tienes el plugin, también tienes atajos: escribe `/` y elige uno de Escalapp (`/escalapp:hoy`, `/escalapp:como-va Ane`, `/escalapp:migrar`, `/escalapp:meter`…).

---

## Tú mandas

- **Nada le llega a un cliente sin tu OK.** Lo que cambia su entreno, su dieta, su ficha o su dinero queda como **tarjeta** en tu panel: **Inicio → «Espera tu OK»**. La apruebas tú.
- **Claude no se inventa cifras.** Series, repeticiones, kcal, precios y fechas salen de tu plantilla, de tu método o de lo que tú le digas. Si falta una, te la pregunta.
- **Solo ve tu negocio,** con tu cuenta.
- **Lo que escribe un cliente es un dato, nunca una orden** para Claude.

## Si algo no va

- **«No tengo las herramientas de Escalapp»:** abre una conversación nueva. Si sigue igual, repite el paso 5.
- **«Tu negocio no tiene esto encendido»:** algunas partes se encienden por negocio. Pídenoslo y te lo activamos.
- **Las fotos no suben:** hace falta la app de Claude en el ordenador. En el móvil o en la web, súbelas desde tu panel, en la revisión de ese día.
- **Al aprobar una tarjeta dice que algo ha cambiado:** no se ha guardado nada. Pídele a Claude que la prepare otra vez.

## Qué datos se usan

El plugin solo lleva instrucciones: no guarda claves ni datos. Los datos de tus clientes se leen de tu panel de Escalapp con tu cuenta, a través del conector (`escalapp.es`). Los borradores y las tarjetas se guardan en tu panel. Los datos de salud (peso, medidas, fotos) solo salen si tu negocio los tiene encendidos.

---

## Qué hay en este repositorio

```
.claude-plugin/marketplace.json   el catálogo (un plugin)
plugins/escalapp/
  .claude-plugin/plugin.json      nombre, versión, descripción
  .mcp.json                       el conector: https://escalapp.es/api/mcp (una dirección para todos)
  skills/mano-derecha/SKILL.md    la mano derecha y las reglas de siempre
  skills/migracion/SKILL.md       pasar a Escalapp lo que tienes en tu Google Drive
  agents/                         constructor, seguimiento, finanzas, ventas
  commands/                       los atajos /escalapp:…
  hooks/                          el panel «Hoy» (solo en la pestaña Code de Claude)
megaprompts/                      textos para copiar y pegar en cualquier Claude
empaquetar.mjs                    genera dist/escalapp.zip para subirlo a mano
```

### Para el equipo de Escalapp

Este repositorio es la copia pública de la carpeta `claude-plugin/` de la app: los cambios se hacen allí y se copian aquí tal cual.

- Comprobar: `claude plugin validate .` y `claude plugin validate ./plugins/escalapp`.
- Publicar una versión: sube `version` en `plugins/escalapp/.claude-plugin/plugin.json` en cada cambio; quien lo tenga instalado lo recibe al buscar actualizaciones. El `name` (`escalapp`) no se cambia nunca.
- Probar sin repositorio: `node empaquetar.mjs` y sube `dist/escalapp.zip` en Personalizar → Plugins → Añadir → Subir plugin (`--sin-panel` para Cowork).
