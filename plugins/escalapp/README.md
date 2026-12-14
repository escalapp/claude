# Escalapp para Claude

Tu negocio de entrenamiento dentro de Claude. Tu mano derecha entiende lo que pides y lo reparte entre tu equipo: el Constructor (bloques y dietas), Seguimiento (revisiones, quién necesita algo, mensajes), Finanzas (la caja y los cobros) y Ventas (interesados). Y te pasa a Escalapp lo que tienes en tu Google Drive. Trabaja con tu método y tus reglas de «Mi método», y lo que llega a un cliente lo apruebas siempre tú.

## Para quién

Entrenadores y centros que usan Escalapp, con un plan de pago de Claude (Pro o Max) para usarlo en Cowork.

## Cómo se usa

1. Instala el plugin (Personalizar → Plugins → Añadir marketplace → `escalapp/claude`) y, en su pestaña **Conectores**, conecta Escalapp con tu cuenta de entrenador. En la pestaña Code o en el terminal también vale:

   ```
   /plugin install escalapp --marketplace escalapp/claude
   ```

2. Escribe `/escalapp:empezar`: comprueba la conexión y te deja listo el resumen de cada mañana.
3. Pide con tus palabras («¿cómo va Ane?», «monta el bloque de Leire») o con los atajos:

| Atajo | Qué hace |
| :- | :- |
| `/escalapp:hoy` | Tu inicio del día: quién necesita algo, revisiones y tres cosas para hoy |
| `/escalapp:repaso` | Quién necesita algo esta semana y tres acciones para hoy |
| `/escalapp:como-va Ane` | Cómo va un cliente y el siguiente paso |
| `/escalapp:bloque Leire` | Bloque nuevo en borrador, para retocarlo y aplicarlo tú |
| `/escalapp:dieta Ane más proteína en la cena` | El cambio en un borrador de su dieta, para publicarlo tú |
| `/escalapp:negocio` | La caja del mes y cuánta atención te piden tus clientes |
| `/escalapp:revisiones` | Revisiones por contestar, con su enlace |
| `/escalapp:mensaje` | Un texto para cada cliente, en una tarjeta que apruebas tú |
| `/escalapp:migrar Ane` | Pasa a Escalapp lo que tienes de Ane en tu Drive (o `todos`): informe antes y tarjetas que apruebas tú |
| `/escalapp:meter` | «Métele este Sheet a Ane»: un bloque, una dieta, una revisión, sus pesos o sus planes, en tarjeta o borrador |

## Trae lo que tienes en tu Drive

Si llevas a tus clientes en Google Drive (formularios de revisión, hojas de medidas y pesos, cuestionarios, bloques en Excel, dietas en Word, tu check list de cobros), Claude te lo pasa a Escalapp. Tú solo apruebas.

1. **Conecta tu Google Drive en Claude.** Ajustes → Conectores → Google Drive → Conectar, y dale permiso para ver tus ficheros.
2. **Instala Escalapp y conecta tu cuenta.** Como arriba: Personalizar → Plugins → Añadir marketplace → `escalapp/claude`, y en su pestaña **Conectores**, **Conectar**.
3. **Escribe `/escalapp:migrar` con el nombre de un cliente** (por ejemplo `/escalapp:migrar Ane Prueba`) **o `todos`.**

Qué pasa después:

- Claude busca sus ficheros en tu Drive y, antes de tocar nada, te enseña un **informe**: qué ha encontrado, qué va a preparar, qué no encaja (te lo pregunta) y qué falta. Hasta que no dices «sí», no prepara nada.
- Luego lo deja todo como **tarjetas** en tu panel (Inicio → «Espera tu OK»), en orden: valoración inicial, revisiones (con sus fotos y vídeos), pesos, bloques, la dieta en borrador y, siempre aparte, tus planes y cobros con su cifra.
- Lo copia tal cual: no resume, no corrige y no pone cifras que no estén escritas. Al cliente no le llega nada hasta que tú lo apruebas.
- Puedes repetirlo cuando quieras: lo que ya está se salta o se completa, nunca se duplica.
- Cualquier otro día, `/escalapp:meter`: «métele este Sheet a Ane» y entra donde toca.

Para traer todo esto, tu negocio tiene que tenerlo encendido (revisiones y medidas, bloques, dieta, y planes y cobros). Si Claude te dice que le falta algo, **pídenos que te lo activemos**. Las fotos y los vídeos de las revisiones los sube Claude desde tu Drive (también las HEIC del iPhone y más de 4 por revisión), y los apruebas en su propia tarjeta. Para eso hace falta Claude con ordenador (la app de escritorio, Cowork o Claude Code): en el chat web no se pueden subir ficheros grandes, y entonces los subes tú desde el panel, en la revisión.

## Lo de hoy y el dinero (si tu negocio lo tiene encendido)

Tu mano derecha también puede mirar la rutina y la dieta que tiene ahora cada cliente (la dieta con sus platos, sin cifras), sus entrenos y sus señales, quién te espera en el chat (sin leer los mensajes) y las revisiones que esperan respuesta o que tocan. Con el dinero encendido, también quién te debe, quién renueva y el plan de cobro de cada cliente, y puede prepararte un pago que ya te han hecho, un cambio de plan o un enlace de pago: siempre como tarjeta aparte, con su cifra a la vista, en tu panel (Inicio → «Espera tu OK»). Nada se cobra ni le llega al cliente hasta que la apruebas tú. Si tu negocio no lo tiene encendido, los atajos funcionan igual con lo que haya.

## Apúntamelo (si tu negocio lo tiene encendido)

Tu mano derecha también puede mirar tus tareas y lo que recuerda de tu negocio, y apuntarte cosas: una tarea («apúntame llamar a Ane el lunes»), marcarla hecha o la nota fijada de un cliente quedan hechas al momento y las deshaces hoy desde el Inicio de tu panel («Hecho hoy»). «Recuerda que…» y pedir una mejora a Escalapp quedan como tarjeta en tu panel para que las apruebes. Nada de esto llega a ningún cliente.

## Cambios en su entreno (si tu negocio lo tiene encendido)

Tu mano derecha también puede preparar cambios en el entreno que tiene ahora cada cliente: cambiar un ejercicio de un día (series, repeticiones, descanso u otro ejercicio), cambiar un ejercicio en todos sus días, el máximo de series por sesión, poner o quitar una pausa (vacaciones, un viaje…), ajustar las series por la fatiga o ponerle a un cliente nuevo el plan de otro cliente o el de tu plantilla. Todo queda como tarjeta en tu panel (Inicio → «Espera tu OK»): nada cambia ni le llega al cliente hasta que lo apruebas tú.

## Su rutina como una hoja (si tu negocio lo tiene encendido)

Dile todos los cambios de golpe («en la pierna de Ane: hip thrust a 4×8 con RIR 1, la sentadilla por prensa, quita el curl y pon el hip thrust el primero») y tu mano derecha los junta en UNA tarjeta con el antes y el después de cada uno: series, repeticiones, RIR, descanso, la nota que lee bajo el ejercicio, cambiar uno por otro, añadir, quitar y el orden. El modo de cada serie (rampa o lineal) es tuyo: eso no lo toca. Nada cambia hasta que apruebas la tarjeta en tu panel.

## Invitar a tus clientes a la app (si tu negocio lo tiene encendido)

«Invita a la app a Ane, Jon y Leire»: tu mano derecha comprueba quién está listo (con su entreno y su dieta puestos) y te prepara una tarjeta con quién se invita y quién aún no y por qué. Al aprobarla, a cada uno le llega su acceso por correo.

## Contestar revisiones (si tu negocio lo tiene encendido)

«Prepárame la respuesta de la revisión de Ane»: tu mano derecha lee lo que te ha contestado y sus medidas, te dice en tres líneas qué ve y, con tu «sí», te deja el BORRADOR de tu respuesta en su revisión, en tu panel. Lo lees, lo retocas y lo envías tú: al cliente no le llega nada desde Claude.

## Cambios en su dieta (si tu negocio lo tiene encendido)

Tu mano derecha también puede preparar cambios en la dieta que tiene publicada cada cliente: cambiar una receta por otra o un ajuste rápido de kcal (la cifra la dices tú), siempre como tarjeta en tu panel para que la apruebes. Y, con las vistas vivas, retocar el borrador de su dieta: cambiar un alimento de un plato sin perder sus alternativas, arreglar un plato que no cuadra, dejar una comida igual que otra, su tamaño, qué come en descanso, el candado, el orden, el plato recomendado o la nota de una comida. Las cantidades y las kcal siempre las pone la app, y nada le llega al cliente hasta que tú pulsas «Publicar».

## Tu biblioteca (si tu negocio lo tiene encendido)

«Créame el ejercicio "press Landmine a una mano"», «añade el yogur de mi marca», «hazme una receta de tortitas con lo que ya tengo», «móntame una rutina de tres días»: tu mano derecha mira antes si ya lo tienes (si existe, no lo duplica) y te lo deja como tarjeta para que lo apruebes. También puede cambiar algo tuyo que ya existe, y la tarjeta te dice a cuántos clientes afecta. Las cifras de un alimento, solo las tuyas o las de la etiqueta. Nunca se borra nada.

## Su ficha y su cuenta (si tu negocio lo tiene encendido)

Tu mano derecha también puede preparar el alta de un cliente nuevo que ya está en tu panel (a quién se parece y desde qué plan o plantilla montar su entreno), activar a un cliente pendiente, retirarlo (con la despedida ya escrita para que se la mandes tú por WhatsApp) o volver a darle de alta, marcar si compite o su nivel, su fase, pedirle una revisión (a uno o a varios a la vez) y, si tu negocio tiene la salud encendida, pedirle solo las medidas de una revisión o mandarle el test de suplementos. Todo queda como tarjeta en tu panel (Inicio → «Espera tu OK»): nada le llega al cliente hasta que lo apruebas tú. Desde Claude no se crea ninguna cuenta, y el dinero va siempre en su propia tarjeta.

## El panel «Hoy»

En Claude Code (la pestaña Code de Claude escritorio, o VS Code) el plugin abre al lado del chat el panel **Hoy**: cuántos necesitan algo, revisiones por contestar, a quién le toca revisión y quién lleva 7 días sin entrenar, con «¿Cómo va?» en cada cliente y botones a los atajos (repasar la semana, revisiones, tu negocio, bloque, dieta, mensaje). Si tu negocio tiene la app y Claude conectados, el panel cuenta lo mismo que el Inicio de tu panel («N cosas» y cada bandeja) con una sola lectura. Lee tu panel sin gastar mensajes y no cambia nada. Si lo cierras, encima del cuadro de texto quedan los atajos («Hoy», «Repasar», «Revisiones», «Negocio»), y `/escalapp:hoy` lo vuelve a abrir.

## Qué datos se usan

El plugin lleva instrucciones y el panel «Hoy», que solo lee: no guarda nada (lo que enseña el panel se olvida al cerrar la sesión). Los datos de tus clientes se leen de tu panel de Escalapp a través del conector (`escalapp.es`), con tu cuenta y solo de tu negocio. Los borradores y las tarjetas se guardan en tu panel; nada llega a un cliente hasta que tú lo apruebas. Los datos de salud solo salen si tu negocio los tiene encendidos.
