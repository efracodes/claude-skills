import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { check, create, preview, update } from './tool.mjs'

// The space is on purpose: real folders have them.
const newTool = () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'tool ')), 'tool-libros')
  create('tool-libros', 'Libros', 'Libros que presto, y a quién', dir)
  return dir
}
const commit = (dir) => {
  execFileSync('git', ['-C', dir, 'add', '-A'])
  execFileSync('git', ['-C', dir, '-c', 'user.name=x', '-c', 'user.email=x@x', 'commit', '-qm', 'x'])
}
const addScreenshots = (dir) => {
  mkdirSync(join(dir, 'docs/screenshots'), { recursive: true })
  for (const name of ['light', 'dark', 'phone-light', 'phone-dark']) writeFileSync(join(dir, `docs/screenshots/${name}.png`), '')
}

test('a new tool has its own name everywhere and only lacks its screenshots', () => {
  const dir = newTool()
  const text = ['src/tool.ts', 'package.json', 'package-lock.json', 'README.md', 'docs/design.md']
    .map((path) => readFileSync(join(dir, path), 'utf8')).join('\n')
  assert.match(text, /id: 'tool-libros'/)
  assert.match(text, /base: '\/tool-libros\/'/)
  assert.match(text, /# Libros\n\nLibros que presto, y a quién\. /)
  assert.doesNotMatch(text, /tool-starter|Plantilla|{{/)
  assert.equal(existsSync(join(dir, 'node_modules')), false)
  assert.deepEqual(check(dir).filter((p) => !p.includes('screenshots')), [])
  assert.equal(check(dir).length, 4)
  addScreenshots(dir)
  assert.deepEqual(check(dir), [])
})

test('refuses bad ids and existing folders', () => {
  assert.throws(() => create('libros', 'Libros', 'x'), /tool-libros/)
  assert.throws(() => create('tool-libros', "L'x", 'x'), /no pueden llevar/)
  assert.throws(() => create('tool-libros', 'Libros', 'x', tmpdir()), /Ya existe/)
})

test('finds what does not follow the common line, and update repairs the shared part', () => {
  const dir = newTool()
  addScreenshots(dir)
  appendFileSync(join(dir, 'src/base/brand.css'), 'body{color:blue}')
  writeFileSync(join(dir, 'src/base/extra.ts'), '')
  rmSync(join(dir, 'e2e/base.spec.ts'))
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  pkg.dependencies.react = '^18.0.0'
  pkg.dependencies.marked = '^1.0.0'
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg))
  const app = join(dir, 'src/ui/App.tsx')
  writeFileSync(app, readFileSync(app, 'utf8').replace('<Credit />', ''))

  const problems = check(dir).join('\n')
  for (const part of ['distinto src/base/brand.css', 'sobra src/base/extra.ts', 'falta e2e/base.spec.ts', 'dependencies.react', '<Credit>']) {
    assert.ok(problems.includes(part), part)
  }

  assert.throws(() => update(dir), /sin commit/)
  commit(dir)
  update(dir)
  assert.deepEqual(check(dir), ['la app no usa <Credit>'])
  assert.equal(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).dependencies.marked, '^1.0.0')
})

test('update does not touch a folder that is not a tool', () => {
  const dir = mkdtempSync(join(tmpdir(), 'other '))
  assert.throws(() => update(dir), /no es una tool/)
})

test('a preview carries the brand inside and draws the same mask as the app', () => {
  const html = preview('{{header}}<p>Hola</p>{{credit}}', 'Libros', 'tool-libros')
  assert.match(html, /data:font\/woff2;base64/)
  assert.doesNotMatch(html, /{{|url\(\.\//)
  assert.match(html, /github\.com\/efracodes\/tool-libros/)
  const brand = readFileSync(resolve(import.meta.dirname, '../template/src/base/Brand.tsx'), 'utf8')
  for (const [, points] of brand.matchAll(/points="([^"]+)"/g)) assert.ok(html.includes(points), points)
})
