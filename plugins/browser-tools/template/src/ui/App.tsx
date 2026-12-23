import { useState, useSyncExternalStore, type FormEvent } from 'react'
import { exportItems, prepareImport } from '../backup'
import { BackupMenu } from '../base/BackupMenu'
import { Credit, Header, Mask } from '../base/Brand'
import { useToast } from '../base/Toast'
import type { Store } from '../db/store'
import type { Item } from '../item'

export function App({ store }: { store: Store }) {
  const [draft, setDraft] = useState('')
  const [toast, setToast] = useToast()
  const items = useSyncExternalStore(store.subscribe, store.getSnapshot)
  if (!items) return <p className="problem">Abriendo tus datos…</p>

  function showError(error: unknown) {
    console.error(error)
    setToast({ text: 'No se pudo guardar el cambio. Exporta un respaldo y recarga la app.' })
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    const title = draft
    setDraft('')
    try {
      await store.add(title)
      // Asks the browser not to evict the data when it runs low on space.
      void navigator.storage?.persist?.()
    } catch (error) {
      setDraft((now) => now || title)
      showError(error)
    }
  }

  async function remove(item: Item) {
    await store.remove(item.id)
    setToast({ text: 'Borrado', undo: () => store.import([item]).catch(showError) })
  }

  return (
    <>
      <main className="app list">
        <Header>
          <BackupMenu onExport={(now) => exportItems(items, now)} onImport={(text) => prepareImport(store, text)}
            onMessage={(text) => setToast({ text })} onError={showError} />
        </Header>
        <form className="new" onSubmit={add}>
          <input aria-label="Nuevo" placeholder="Escribe algo" autoComplete="off"
            value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button className="primary">Guardar</button>
        </form>
        {items.length ? (
          <ul>
            {items.map((item) => (
              <li key={item.id} className="item">
                <b>{item.title}</b>
                <button className="del" aria-label={`Borrar ${item.title}`}
                  onClick={() => remove(item).catch(showError)}>Borrar</button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty"><Mask /><b>Agrega lo primero</b>Se guarda solo en este browser.</div>
        )}
      </main>
      <Credit />
      {toast}
    </>
  )
}
