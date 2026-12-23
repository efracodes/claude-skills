import { BackupError, createBackup, isRecord, isUuid, newestById, openBackup, parseDate } from './base/backup'
import type { Import } from './base/BackupMenu'
import { count } from './base/text'
import type { Store } from './db/store'
import type { Item } from './item'

/** Raise it when the shape of the backup changes, and keep reading the old ones. */
const VERSION = 1

export const exportItems = (items: Item[], now: Date) => createBackup(VERSION, { items }, now)

export function parseItems(text: string): Item[] {
  const { items } = openBackup(text, VERSION)
  if (!Array.isArray(items)) throw new BackupError('El respaldo está dañado: no tiene la lista.')
  return newestById(items.map(parseItem))
}

function parseItem(value: unknown, index: number): Item {
  if (isRecord(value)) {
    const { id, title } = value
    const createdAt = parseDate(value.createdAt)
    const updatedAt = parseDate(value.updatedAt)
    if (isUuid(id) && typeof title === 'string' && createdAt && updatedAt) {
      return { id: id.toLowerCase(), title, createdAt, updatedAt }
    }
  }
  throw new BackupError(`El respaldo está dañado: no se pudo leer el elemento ${index + 1}. No se importó nada.`)
}

export async function prepareImport(store: Store, text: string): Promise<Import> {
  const items = parseItems(text)
  if (!items.length) throw new BackupError('El respaldo está vacío.')
  const total = count(items.length, 'elemento', 'elementos')
  return {
    question: `El archivo tiene ${total}. De los repetidos se conserva la versión más reciente. No se borra nada.`,
    action: `Importar ${total}`,
    async run() {
      await store.import(items)
      return 'Respaldo importado'
    },
  }
}
