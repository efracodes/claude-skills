import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import { exportItems, parseItems } from '../src/backup'
import { BackupError } from '../src/base/backup'
import { migrate } from '../src/base/database'
import { migrations } from '../src/db/migrations'
import { addItem, deleteItem, importItems, listItems } from '../src/db/repo'

const ID = '0193f000-0000-7000-8000-000000000001'
let db: PGlite
beforeAll(async () => {
  db = await PGlite.create()
  await migrate(db, migrations)
})
beforeEach(() => db.exec('delete from items'))
afterAll(() => db.close())

test('adding the same item twice keeps one, so it is safe to repeat', async () => {
  await addItem(db, ID, ' Uno ')
  await addItem(db, ID, ' Uno ')
  expect((await listItems(db)).map((i) => i.title)).toEqual(['Uno'])
})

test('a deleted item comes back the same from a backup', async () => {
  await addItem(db, ID, 'Uno')
  const before = await listItems(db)
  await deleteItem(db, ID)
  expect(await listItems(db)).toEqual([])
  await importItems(db, parseItems(exportItems(before, new Date())))
  expect(await listItems(db)).toEqual(before)
})

test('importing an older version does not replace the saved one', async () => {
  await addItem(db, ID, 'Actual')
  await importItems(db, [{ id: ID, title: 'Vieja', createdAt: new Date(0), updatedAt: new Date(0) }])
  expect((await listItems(db))[0]!.title).toBe('Actual')
})

test('rejects a backup with a damaged item', () => {
  const file = exportItems([{ id: '1', title: 'x', createdAt: new Date(), updatedAt: new Date() }], new Date())
  expect(() => parseItems(file)).toThrow(BackupError)
})
