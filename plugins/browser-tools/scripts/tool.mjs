#!/usr/bin/env node
// Creates, compares and updates the tools made from ../template, and builds visual previews.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), '../template')

/** The same in every tool, byte for byte. A folder covers everything in it. */
const SHARED = [
  'src/base', 'tests/base', 'e2e/base.spec.ts', 'index.html', 'vite.config.ts', 'vitest.config.ts',
  'playwright.config.ts', 'tsconfig.json', '.gitignore', '.github/workflows/ci.yml',
  'public/icon.svg', 'public/icon-192.png', 'public/icon-512.png', 'LICENSE',
]
const GENERATED = ['node_modules', 'dist', 'test-results', 'playwright-report', '.DS_Store']

class UsageError extends Error {}
const read = (...path) => readFileSync(join(...path), 'utf8')
const readJson = (...path) => JSON.parse(read(...path))

function filesIn(root, path) {
  const full = join(root, path)
  if (!existsSync(full)) return []
  if (!statSync(full).isDirectory()) return [path]
  return readdirSync(full).filter((name) => !GENERATED.includes(name)).flatMap((name) => filesIn(root, join(path, name)))
}

function readTool(dir) {
  const source = existsSync(join(dir, 'src/tool.ts')) ? read(dir, 'src/tool.ts') : ''
  const value = (key) => source.match(new RegExp(`^\\s*${key}: '(.*)',$`, 'm'))?.[1]
  return { id: value('id'), name: value('name'), base: value('base') }
}

export function create(id, name, description, dir = id) {
  if (!/^tool-[a-z0-9]+(-[a-z0-9]+)*$/.test(id ?? '')) throw new UsageError('El id debe ser como tool-libros.')
  if (!name || !description) throw new UsageError('Faltan el nombre y la descripción.')
  if (/['\\<>\n]/.test(name + description)) throw new UsageError("El nombre y la descripción no pueden llevar ' \\ < >.")
  if (existsSync(dir)) throw new UsageError(`Ya existe ${dir}.`)

  cpSync(TEMPLATE, dir, { recursive: true, filter: (path) => !GENERATED.includes(basename(path)) })
  rmSync(join(dir, 'docs/screenshots'), { recursive: true, force: true }) // they show the template
  const edit = (path, change) => writeFileSync(join(dir, path), change(read(dir, path)))
  const starter = readTool(TEMPLATE)
  edit('src/tool.ts', (text) => text
    .replaceAll(starter.id, () => id)
    .replace(`name: '${starter.name}'`, () => `name: '${name}'`)
    .replace(/description: '.*'/, () => `description: '${description}'`))
  for (const path of ['package.json', 'package-lock.json']) edit(path, (text) => text.replaceAll(`"${starter.id}"`, `"${id}"`))
  const values = { id, name, description }
  for (const path of ['README.md', 'docs/design.md']) {
    edit(path, (text) => text.replace(/{{(id|name|description)}}/g, (_, key) => values[key]))
  }
  execFileSync('git', ['init', '-q', '-b', 'main', dir])
}

/** What in this tool does not follow the common line. */
export function check(dir = '.') {
  const problems = []
  for (const shared of SHARED) {
    const [expected, actual] = [filesIn(TEMPLATE, shared), filesIn(dir, shared)]
    for (const path of expected) {
      if (!actual.includes(path)) problems.push(`falta ${path}`)
      else if (!readFileSync(join(TEMPLATE, path)).equals(readFileSync(join(dir, path)))) problems.push(`distinto ${path}`)
    }
    for (const path of actual) if (!expected.includes(path)) problems.push(`sobra ${path}`)
  }

  const [expected, actual] = [readJson(TEMPLATE, 'package.json'), readJson(dir, 'package.json')]
  for (const group of ['scripts', 'dependencies', 'devDependencies']) {
    for (const [key, value] of Object.entries(expected[group])) {
      if (actual[group]?.[key] !== value) problems.push(`package.json: ${group}.${key} debe ser "${value}"`)
    }
  }

  const { id, base } = readTool(dir)
  if (!id) problems.push('src/tool.ts no tiene id')
  if (id !== actual.name) problems.push(`package.json se llama ${actual.name} y src/tool.ts dice ${id}`)
  if (base !== `/${id}/` && base !== '/') problems.push(`src/tool.ts: base debe ser "/${id}/", o "/" con dominio propio`)

  const source = filesIn(dir, 'src').filter((path) => path.endsWith('.tsx') && !path.startsWith(join('src', 'base')))
    .map((path) => read(dir, path)).join('\n')
  for (const part of ['Header', 'Credit', 'BackupMenu']) {
    if (!source.includes(`<${part}`)) problems.push(`la app no usa <${part}>`)
  }

  const readme = existsSync(join(dir, 'README.md')) ? read(dir, 'README.md') : ''
  if (/{{\w+}}/.test(readme)) problems.push('README.md tiene campos sin llenar')
  if (!readme.includes('https://efra.codes/')) problems.push('README.md no enlaza a efra.codes')
  for (const name of ['light', 'dark', 'phone-light', 'phone-dark']) {
    const image = `docs/screenshots/${name}.png`
    if (!readme.includes(image)) problems.push(`README.md no muestra ${image}`)
    if (!existsSync(join(dir, image))) problems.push(`falta ${image}: npm run build && npm run screenshots`)
  }
  return problems
}

/** Copies the common files over the ones in the tool. */
export function update(dir = '.') {
  if (!readTool(dir).id) throw new UsageError(`${resolve(dir)} no es una tool: falta src/tool.ts.`)
  const pending = execFileSync('git', ['-C', dir, 'status', '--porcelain'], { encoding: 'utf8' })
  if (pending) throw new UsageError('Hay cambios sin commit. Haz commit primero, para poder revisar la actualización.')
  for (const shared of SHARED) {
    rmSync(join(dir, shared), { recursive: true, force: true })
    mkdirSync(dirname(join(dir, shared)), { recursive: true })
    for (const path of filesIn(TEMPLATE, shared)) cpSync(join(TEMPLATE, path), join(dir, path))
  }
  const [expected, actual] = [readJson(TEMPLATE, 'package.json'), readJson(dir, 'package.json')]
  for (const group of ['scripts', 'dependencies', 'devDependencies']) actual[group] = { ...actual[group], ...expected[group] }
  writeFileSync(join(dir, 'package.json'), JSON.stringify(actual, null, 2) + '\n')
}

const MASK = `<svg class="mask" viewBox="7 11 21.5 43" aria-hidden="true"><polygon points="8,26 11,12 17,24" fill="#c83b2c"/><polygon points="26,26 23,12 17,24" fill="#edb333"/><polygon points="16,40.5 27.5,53 22.5,38.5" fill="#c83b2c"/><circle cx="17" cy="34" r="9" fill="var(--ink)"/>`
const FACE = `<g fill="var(--bg)"><circle cx="13.8" cy="31.2" r="2.1"/><circle cx="20.2" cy="31.2" r="2.1"/><polygon points="11.4,36.2 22.6,36.2 21,41 18.4,37.6 15.6,41 13,37.6"/></g>`

/** One HTML file that shows a mockup with the real brand, in light and dark and on both sizes. */
export function preview(mockup, name, id) {
  const css = read(TEMPLATE, 'src/base/brand.css').replace(/url\(\.\/(fonts\/[\w-]+\.woff2)\)/g, (_, font) =>
    `url(data:font/woff2;base64,${readFileSync(join(TEMPLATE, 'src/base', font)).toString('base64')})`)
  const mask = `${MASK}${FACE}</svg>`
  const parts = {
    mask,
    header: `<header><div class="brand">${mask}<h1>${name}</h1></div><button class="icon" aria-label="Más opciones">⋯</button></header>`,
    credit: `<footer class="credit"><div><a class="word" href="https://efra.codes/" target="_blank" rel="noopener" aria-label="efra.codes">efra${MASK}</svg>codes</a><a class="code" href="https://github.com/efracodes/${id}" target="_blank" rel="noopener">Código en GitHub</a></div></footer>`,
  }
  const body = mockup.replace(/{{(mask|header|credit)}}/g, (_, key) => parts[key])
  const page = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root">${body}</div></body></html>`
  const data = JSON.stringify(page).replaceAll('<', '\\u003c')
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vista previa: ${name}</title>
<style>*{box-sizing:border-box}body{margin:0;height:100dvh;display:flex;flex-direction:column;background:#8a7f77;font:14px system-ui,sans-serif}
nav{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;padding:8px 14px;background:#c83b2c;color:#fff}nav p{margin:0;flex:1 1 220px}
button{font:inherit;padding:7px 11px;border:0;border-radius:3px;background:none;color:#fff;cursor:pointer}button[aria-pressed=true]{background:#1c1411}
iframe{flex:1;min-height:0;width:100%;border:0;margin:auto}iframe.phone{flex:none;width:390px;max-width:100%;height:min(780px,calc(100dvh - 60px))}</style></head>
<body><nav><p>Vista previa con datos de ejemplo. Al recargar se reinicia.</p>
<div role="group" aria-label="Vista"><button aria-pressed="true" data-look="light">Clara</button><button aria-pressed="false" data-look="dark">Oscura</button></div>
<div role="group" aria-label="Tamaño"><button aria-pressed="true" data-size="">Escritorio</button><button aria-pressed="false" data-size="phone">Celular</button></div></nav>
<iframe title="${name}"></iframe>
<script>
const frame=document.querySelector('iframe');let look='light';
const paint=()=>{frame.contentDocument.documentElement.style.colorScheme=look};
frame.onload=paint;frame.srcdoc=${data};
document.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 if('look' in b.dataset){look=b.dataset.look;paint()}else frame.className=b.dataset.size});
</script></body></html>
`
}

const USAGE = `Uso:
  tool.mjs new <id> <nombre> <descripción> [carpeta]   crea una tool desde la plantilla
  tool.mjs check [carpeta]                             dice en qué se aparta de la línea común
  tool.mjs update [carpeta]                            copia la base común más reciente
  tool.mjs preview <maqueta.html> <salida.html> <nombre> <id>   vista previa con la marca`

function main([command, ...args]) {
  if (command === 'new') {
    create(...args)
    console.log(`Creada en ${args[3] ?? args[0]}`)
  } else if (command === 'check') {
    const problems = check(...args)
    console.log(problems.length ? problems.map((p) => `- ${p}`).join('\n') : 'Sigue la línea común.')
    if (problems.length) process.exitCode = 1
  } else if (command === 'update') {
    update(...args)
    console.log('Base actualizada. Revisa git diff, corre npm install y todas las pruebas.')
  } else if (command === 'preview' && args.length === 4) {
    writeFileSync(args[1], preview(read(args[0]), args[2], args[3]))
    console.log(`Vista previa en ${args[1]}`)
  } else {
    throw new UsageError(USAGE)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2))
  } catch (error) {
    if (!(error instanceof UsageError)) throw error
    console.error(error.message)
    process.exitCode = 2
  }
}
