import type { Database } from '../base/database'
import { createLiveStore } from '../base/live-store'
import { uuidv7 } from '../base/uuid'
import type { Item } from '../item'
import { addItem, deleteItem, importItems, listItems } from './repo'

export function createStore(db: Database, onError: (error: unknown) => void) {
  const { change, ...live } = createLiveStore(db, () => listItems(db), onError)
  return {
    ...live,
    add(title: string) {
      const id = uuidv7() // made outside the operation, so repeating it does not add another
      return change(() => addItem(db, id, title))
    },
    remove: (id: string) => change(() => deleteItem(db, id)),
    import: (items: Item[]) => change(() => importItems(db, items)),
  }
}

export type Store = ReturnType<typeof createStore>
