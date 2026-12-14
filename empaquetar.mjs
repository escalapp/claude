#!/usr/bin/env node
/**
 * Empaqueta el plugin para probarlo sin repositorio: `node empaquetar.mjs` → `dist/escalapp.zip`, listo para
 * Personalizar → Plugins → Añadir → Subir plugin. El zip lleva el CONTENIDO de `plugins/escalapp` en su raíz
 * (`.claude-plugin/plugin.json` arriba del todo), que es lo que pide la subida.
 *
 * Antes de empaquetar comprueba lo básico (JSON que se leen, campos obligatorios, sin `bin/` ni nada que Cowork no cargue,
 * sin secretos en `.mcp.json`) y para si algo falla. Sin dependencias: solo Node.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import * as zlib from 'node:zlib';

const RAIZ = dirname(fileURLToPath(import.meta.url));
const PLUGIN = join(RAIZ, 'plugins', 'escalapp');
// `--sin-panel`: el mismo plugin sin el panel «Hoy» (hooks/ y types/), de reserva por si Cowork no acepta un plugin con mod.
const SIN_PANEL = process.argv.includes('--sin-panel');
const SALIDA = join(RAIZ, 'dist', SIN_PANEL ? 'escalapp-sin-panel.zip' : 'escalapp.zip');

function fallo(mensaje) {
    console.error(`✖ ${mensaje}`);
    process.exit(1);
}

const leerJson = (ruta) => {
    try {
        return JSON.parse(readFileSync(ruta, 'utf8'));
    } catch (e) {
        return fallo(`${relative(RAIZ, ruta)} no es un JSON válido: ${e.message}`);
    }
};

/** Lo mínimo para que la subida no lo rechace (la validación de verdad: `claude plugin validate`). */
function comprobar() {
    const manifiesto = leerJson(join(PLUGIN, '.claude-plugin', 'plugin.json'));
    if (manifiesto.name !== 'escalapp') fallo('plugin.json: el name tiene que ser «escalapp» (no se cambia nunca).');
    for (const campo of ['displayName', 'version', 'description', 'license']) if (!manifiesto[campo]) fallo(`plugin.json: falta ${campo}.`);
    if (!/^\d+\.\d+\.\d+$/.test(manifiesto.version)) fallo('plugin.json: version tiene que ser X.Y.Z.');
    const mercado = leerJson(join(RAIZ, '.claude-plugin', 'marketplace.json'));
    if (mercado.plugins?.[0]?.name !== manifiesto.name) fallo('marketplace.json: el plugin tiene que llamarse igual que en plugin.json.');
    const mcp = leerJson(join(PLUGIN, '.mcp.json'));
    for (const [nombre, servidor] of Object.entries(mcp.mcpServers ?? {})) {
        if (servidor.type !== 'http' || !/^https:\/\/[^\s${}]+$/.test(servidor.url ?? '')) fallo(`.mcp.json: ${nombre} tiene que ser http con una URL https fija.`);
        if (servidor.headers || servidor.env) fallo(`.mcp.json: ${nombre} no puede llevar cabeceras ni variables (nada de secretos).`);
    }
    // El panel «Hoy» (un mod): hooks.json nombra UN módulo y existe.
    const ganchos = leerJson(join(PLUGIN, 'hooks', 'hooks.json'));
    if (!Array.isArray(ganchos.modules) || ganchos.modules.length !== 1 || !existe(join(PLUGIN, 'hooks', ganchos.modules[0]))) fallo('hooks/hooks.json: tiene que nombrar un módulo que exista.');
    for (const prohibido of ['bin', '.lsp.json', 'output-styles', 'themes', 'settings.json']) {
        if (existe(join(PLUGIN, prohibido))) fallo(`${prohibido}: Cowork no lo carga (y con bin/ ni se instala).`);
    }
}

function existe(ruta) {
    try {
        statSync(ruta);
        return true;
    } catch {
        return false;
    }
}

function ficheros(dir) {
    return readdirSync(dir, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((e) => (e.isDirectory() ? ficheros(join(dir, e.name)) : [join(dir, e.name)]));
}

// CRC-32 de zlib (Node ≥ 20.15); si no está, la tabla de siempre.
const TABLA = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
const crc32 =
    typeof zlib.crc32 === 'function'
        ? (buf) => zlib.crc32(buf) >>> 0
        : (buf) => {
              let c = 0xffffffff;
              for (const b of buf) c = TABLA[(c ^ b) & 0xff] ^ (c >>> 8);
              return (c ^ 0xffffffff) >>> 0;
          };

/** Fecha fija: el mismo plugin da el mismo zip, byte a byte. */
const FECHA_DOS = ((2026 - 1980) << 9) | (1 << 5) | 1;

function zip(entradas) {
    const locales = [];
    const centrales = [];
    let offset = 0;
    for (const { nombre, datos } of entradas) {
        const nombreBuf = Buffer.from(nombre, 'utf8');
        const comprimido = deflateRawSync(datos, { level: 9 });
        const crc = crc32(datos);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(20, 4);
        local.writeUInt16LE(0x0800, 6); // nombres en UTF-8
        local.writeUInt16LE(8, 8); // deflate
        local.writeUInt16LE(0, 10);
        local.writeUInt16LE(FECHA_DOS, 12);
        local.writeUInt32LE(crc, 14);
        local.writeUInt32LE(comprimido.length, 18);
        local.writeUInt32LE(datos.length, 22);
        local.writeUInt16LE(nombreBuf.length, 26);
        local.writeUInt16LE(0, 28);
        locales.push(local, nombreBuf, comprimido);
        const central = Buffer.alloc(46);
        central.writeUInt32LE(0x02014b50, 0);
        central.writeUInt16LE(20, 4);
        central.writeUInt16LE(20, 6);
        central.writeUInt16LE(0x0800, 8);
        central.writeUInt16LE(8, 10);
        central.writeUInt16LE(0, 12);
        central.writeUInt16LE(FECHA_DOS, 14);
        central.writeUInt32LE(crc, 16);
        central.writeUInt32LE(comprimido.length, 20);
        central.writeUInt32LE(datos.length, 24);
        central.writeUInt16LE(nombreBuf.length, 28);
        central.writeUInt32LE(offset, 42);
        centrales.push(central, nombreBuf);
        offset += local.length + nombreBuf.length + comprimido.length;
    }
    const directorio = Buffer.concat(centrales);
    const fin = Buffer.alloc(22);
    fin.writeUInt32LE(0x06054b50, 0);
    fin.writeUInt16LE(entradas.length, 8);
    fin.writeUInt16LE(entradas.length, 10);
    fin.writeUInt32LE(directorio.length, 12);
    fin.writeUInt32LE(offset, 16);
    return Buffer.concat([...locales, directorio, fin]);
}

comprobar();
// Fuera del zip: los tipos que escribe Claude al cargar el panel y las pruebas del panel (`claude plugin test`).
const FUERA = SIN_PANEL ? /^(\.claude-plugin\/types\/|tests\/|hooks\/|types\/)/ : /^(\.claude-plugin\/types\/|tests\/)/;
const entradas = ficheros(PLUGIN)
    .filter((ruta) => !FUERA.test(relative(PLUGIN, ruta).split(sep).join('/')))
    .map((ruta) => ({ nombre: relative(PLUGIN, ruta).split(sep).join('/'), datos: readFileSync(ruta) }))
    .map((e) => {
        if (!SIN_PANEL || e.nombre !== '.claude-plugin/plugin.json') return e;
        // Sin el panel, el manifiesto no puede nombrar sus tipos.
        const { types: _tipos, ...manifiesto } = JSON.parse(e.datos.toString('utf8'));
        void _tipos;
        return { ...e, datos: Buffer.from(`${JSON.stringify(manifiesto, null, 2)}\n`, 'utf8') };
    });
mkdirSync(dirname(SALIDA), { recursive: true });
writeFileSync(SALIDA, zip(entradas));
console.log(`✔ ${relative(RAIZ, SALIDA).split(sep).join('/')} (${entradas.length} ficheros):`);
for (const e of entradas) console.log(`  ${e.nombre}`);
