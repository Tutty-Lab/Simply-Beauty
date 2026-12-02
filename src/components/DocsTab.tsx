import type { StoreConfig } from "../lib/stores";
export function DocsTab({ stores }: { stores: StoreConfig[] }) {
  return <div className="space-y-4">{stores.map(store => <section key={store.id} className="rounded-lg border bg-white p-4 space-y-2">
    <h2 className="font-semibold">{store.name}</h2><p>{store.notes}</p>
    
  </section>)}</div>;
}



