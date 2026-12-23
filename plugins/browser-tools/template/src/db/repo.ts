import type { Db } from '../base/database'
import type { Item } from '../item'

export async function listItems(db: Pick<Db, 'query'>): Promise<Item[]> {
  const { rows } = await db.query<Item>(
    `select id, title, created_at as "createdAt", updated_at as "updatedAt"
     from items order by created_at desc, id desc`,
  )
  return rows
}

export async function addItem(db: Pick<Db, 'query'>, id: string, title: string): Promise<void> {
  await db.query('insert into items (id, title) values ($1, $2) on conflict (id) do nothing', [id, title.trim()])
}

export async function deleteItem(db: Pick<Db, 'query'>, id: string): Promise<void> {
  await db.query('delete from items where id = $1', [id])
}

/** Adds the missing items. For the ones that exist, the most recent version wins. */
export async function importItems(db: Db, items: Item[]): Promise<void> {
  await db.transaction(async (tx) => {
    for (const i of items) {
      await tx.query(
        `insert into items (id, title, created_at, updated_at) values ($1, $2, $3, $4)
         on conflict (id) do update set title = excluded.title,
           created_at = excluded.created_at, updated_at = excluded.updated_at
         where excluded.updated_at > items.updated_at`,
        [i.id, i.title, i.createdAt, i.updatedAt],
      )
    }
  })
}
