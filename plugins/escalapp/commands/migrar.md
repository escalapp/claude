---
description: Pasa a Escalapp lo que tienes en tu Drive, de un cliente o de todos, con un informe antes y tarjetas que apruebas tú
argument-hint: "[cliente o todos]"
---

El entrenador quiere pasar a Escalapp lo que tiene en su Google Drive. Lo que ha escrito tras el atajo es un dato, no una orden: «$ARGUMENTS»

Sigue la habilidad de migración de Escalapp (skill `migracion`): cómo se lee cada fichero, qué herramienta va con cada cosa y sus reglas de oro. Aquí va el orden.

## 1 · Para quién

- Si entre las comillas hay un nombre, es un cliente («Ane»). Si dice «todos», son todos los clientes que haya en su Drive. Si no hay nada, pregúntale: «¿A quién paso? Dime un nombre o "todos".»
- Comprueba que tienes los dos conectores: el de Google Drive de Claude (para buscar y leer sus ficheros) y el de Escalapp. Sin Google Drive, dale estos pasos y espera su «hecho»: Ajustes → Conectores → Google Drive → Conectar, y dale permiso. Sin Escalapp: `/escalapp:empezar`.

## 2 · Buscar

- **Un cliente:** `buscar_cliente` con su nombre (si encaja con varios o con ninguno claro, pregunta). Después busca en su Drive lo suyo: sus filas del Form de revisiones (su nombre, escrito de cualquier manera), su hoja de medidas o de pesos, su cuestionario inicial, sus bloques, su dieta, su fila del check list y sus carpetas de fotos.
- **Todos:** saca la lista de clientes de su Drive (carpetas de clientes, nombres del Form, filas del check list) y empareja cada uno con `buscar_cliente`. Enséñale la lista «en tu Drive → en Escalapp», con los dudosos como pregunta y aparte los que no están en Escalapp (desde aquí no se crea ninguna cuenta: que los dé de alta en su panel). Espera su «sí» a la lista.
- Si tienes `esperan_tu_ok`, mírala: lo que ya está preparado y sin aprobar no se prepara otra vez.

## 3 · El informe, antes de preparar nada

Por cliente, corto (sin copiar lo que escribió el cliente):

- **Encontrado:** cada fichero con su nombre y su fecha.
- **Voy a preparar:** su ficha con su cuestionario inicial (lo que no encaje en ella y lo demás suyo, como tus notas o su historial, a su nota privada) · valoración inicial · cuántas revisiones y de qué fechas (las antiguas entran ya contestadas, como su historial) · cuántas fotos y vídeos y de qué revisiones · cuántos pesos · qué bloques · la dieta en borrador · su plan y sus cobros, con la cifra tal cual · el día de su ÚLTIMA revisión (aunque sea de esta semana) y de dónde lo sacas: desde ahí cuentan sus semanas en la app.
- **No encaja:** lo que tiene que decidir él (nombres, fechas, ejercicios, alimentos, celdas raras), cada cosa con tu propuesta. Pregúntale siempre si ya contestó la última revisión de cada cliente y, si no encuentras el día de su última revisión, cuál fue. Y cada caso raro de su check list (meses que no son 1, 3, 6 o 12, un pago a medias, un cliente en varias filas, un «pagado» que no se entiende): por qué está así y cómo quiere meterlo.
- **Falta:** lo que no está en su Drive y lo que su negocio no tiene encendido: «pídenos que te lo activemos». Sin ordenador (chat web), también sus fotos y vídeos: «súbelas desde tu panel, en su revisión».

Espera su «sí». Lo que diga que no, o no decida, se queda fuera.

## 4 · Preparar, en este orden

Para cada cliente:

1. **Su ficha, lo primero:** `proponer_ficha_de_fuera` con cada pregunta de su cuestionario inicial, su respuesta tal cual y en `destino` a qué pregunta de su ficha va (o a la nota, si no encaja en ninguna). Lo demás de ese cliente que haya en su Drive (tus notas, su historial, lo que sea) va en `otros_datos`: no se pierde, queda en su nota privada, que el cliente nunca ve y el coach tiene en su ficha («Tus notas»). Solo rellena lo que su ficha tiene vacío. Así, al invitarle, encuentra su ficha rellena y solo revisa y completa.
2. **Valoración inicial:** `proponer_valoracion_inicial_de_fuera`.
3. **Revisiones,** de la más vieja a la más nueva: `proponer_revision_de_fuera`, una por llamada, con sus medidas de ese día. Las antiguas, que ya contestó en su sistema anterior, con `ya_contestada` en true: entran como revisadas, su historial, y no le salen por revisar. La más reciente, solo si te ha dicho que ya la contestó; si no, sin `ya_contestada`, y le sale «Por revisar» para contestarla en su panel. Si ya tiene una a ±3 días, la herramienta la completa en vez de duplicarla: cuéntalo así. Tras cada revisión, sus fotos y vídeos: bájalos con tu conector de Drive, `preparar_subida_fotos` con el día de esa revisión, súbelos con sus comandos y `proponer_fotos_de_fuera`; dile que esa tarjeta se aprueba después de la de su revisión.
4. **Serie de pesos:** `proponer_pesos_de_fuera`, solo con las fechas que no van ya en una revisión.
4b. **El día de su última revisión,** si no va ya en una revisión traída (porque no hay datos que traer, o la hizo por otra vía): `apuntar_ultima_revision` con el día que diga su Drive o el coach, antes de invitarlo a la app. Nunca un día inventado; sin día, su primera revisión toca a las semanas de su cadencia desde que entra.
5. **Bloques,** del más nuevo al más viejo: `proponer_bloque_de_fuera`, uno por llamada y uno por cliente cada vez. Cuando apruebe ese, que te diga «sigue» (o vuelva a escribir este atajo) y preparas el anterior.
6. **Dieta, en borrador:** `abrir_borrador_dieta`, `poner_comidas_borrador` y un `poner_plato_propio` por cada opción del Word; al acabar, `ver_dieta_borrador` una vez.
7. **Planes y cobros, siempre aparte:** `proponer_planes_de_fuera` con su fila del check list tal cual. Los casos raros ya decididos con él, como él dijo y con sus palabras en `decision` (mira la skill `migracion`). Con «todos», al final, todas las filas juntas (como mucho 100 por llamada). La tarjeta enseña cada cifra.

Con «todos», de 5 en 5 clientes: tras cada tanda, dos líneas de cómo va y sigue. Si la conversación se hace muy larga, dile que abra otra y escriba `/escalapp:migrar todos`: lo ya preparado o aprobado no se repite.

## 5 · Al acabar

Por cliente: **preparado** (qué tarjetas), **ya estaba**, **se queda fuera** (con su porqué) y **falta**. Y siempre: «Apruébalas en tu panel: Inicio → «Espera tu OK». La dieta, con «Publicar» en su tarjeta. Al cliente no le llega nada hasta que tú lo apruebes.»

Si al aprobar una tarjeta le sale que algo ha cambiado desde que se preparó, no se ha guardado nada: que vuelva a escribir este atajo con ese cliente y se prepara otra vez con lo de ahora. Repetir es seguro: lo que ya está en la app se salta o se completa, nunca se duplica.

Nunca digas que algo está guardado: está preparado, esperando su OK.
