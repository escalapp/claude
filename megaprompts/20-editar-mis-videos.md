# Tu editor de vídeo: reels con tu marca, como los que te gustan

**Para qué:** dejar en tu ordenador un editor de vídeo dentro de Claude. Desde ese momento le pasas un reel que te gusta y tus vídeos, y te monta uno con ese formato y tu marca: cortes, subtítulos palabra a palabra, zooms, sonidos, portada y texto para publicar. Gratis de base.

No hace falta tener Escalapp conectado para usarlo. Si ya lo tienes, se queda como está: el editor va aparte.

**Antes de pegarlo (una sola vez):**

1. **Tu cuenta de Claude:** plan **Pro** o superior (con el gratuito no funciona).
2. **La app de Claude en tu ordenador:** entra en **claude.ai/download**, descarga la de tu ordenador (Windows o Mac), ábrela y entra con tu cuenta. El editor trabaja con los vídeos de tu ordenador, así que no vale la web ni el móvil.
3. En la app, entra en **Code** y elige una carpeta de tu ordenador (por ejemplo, **Documentos**).
4. Copia el recuadro gris (el botón de copiar, arriba a la derecha), pégalo y pulsa Enviar.

**Claude lo hace todo él, en esa misma conversación.** Tarda unos 15-30 minutos, casi todo esperando descargas. Si te pide permiso para hacer algo en tu ordenador, pulsa **Permitir**. Si se corta, vuelve a pegarlo: sigue donde lo dejaste.

```
Quiero instalar el editor de vídeo de Escalapp para que a partir de ahora me edites mis vídeos para redes. No sé nada de tecnología: hazlo tú todo, de principio a fin, en esta misma conversación. Frases cortas y sin palabras técnicas. Nunca me pidas que escriba comandos, que instale plugins ni que pegue claves aquí. Si ya tengo Escalapp conectado, no lo toques.

1. Si no puedes lanzar órdenes en mi ordenador, dime que abra la app de Claude → Code → elija una carpeta y pegue este texto allí, y para.
2. Si dentro de mi carpeta de usuario no está EscalappEditor/.editor/INSTALAR.md, baja el editor de github.com/escalapp/editor a EscalappEditor/.editor. No hace falta git: curl y tar ya vienen en Windows y en Mac.
   - Bash (Mac, o Windows con Git Bash):
     mkdir -p ~/EscalappEditor/.editor && cd ~/EscalappEditor/.editor && curl -fsSL https://codeload.github.com/escalapp/editor/tar.gz/refs/heads/main | tar -xz --strip-components 1
   - PowerShell (Windows):
     $d = "$HOME\EscalappEditor\.editor"; New-Item -ItemType Directory -Force $d | Out-Null; curl.exe -fsSL -o "$env:TEMP\escalapp-editor.tgz" https://codeload.github.com/escalapp/editor/tar.gz/refs/heads/main; tar -xzf "$env:TEMP\escalapp-editor.tgz" -C $d --strip-components 1
3. Lee EscalappEditor/.editor/INSTALAR.md y síguelo hasta el final.
```

Después, la guía de uso (qué pedirle y cómo pasar los vídeos del móvil): https://github.com/escalapp/editor/blob/main/docs/GUIA.md
