# Data layer

NEXORA has no backend. This folder stands in for one, so replacing it with real requests
would not change anything outside it.

```
Components ── read ──> src/stores (client cache) <── changes ──┐
     │                                                         │
     └── call ──> src/stores/actions ── optimistic update ──> src/lib/api ──> localStorage
```

- **One saved copy.** Only the API writes workspace data to localStorage, and only after a
  change succeeds. The stores hold a cache in memory, so an unconfirmed change is never saved.
  Preferences are the exception: they belong to the browser, so their store saves itself.
- **Validated on both sides.** Zod checks what goes into every call and what comes out.
- **All or nothing.** A change runs in a transaction. If any part fails, none of it is kept.
- **Changes come back whole.** Each write returns every record it touched, so deleting a project
  also clears its tasks and comments from the stores.
- **Other tabs.** Every transaction starts from the latest saved data, so two tabs never
  overwrite each other.

| File            | Purpose                                               |
| --------------- | ----------------------------------------------------- |
| `errors.ts`     | What can go wrong, as one `ApiError` with a code      |
| `simulation.ts` | Latency and failures, both repeatable                 |
| `storage.ts`    | Reads and writes localStorage; recovers from bad data |
| `database.ts`   | The current data and its transactions                 |
| `request.ts`    | Wraps every call: wait, maybe fail, run, validate     |
| the rest        | One file of calls for each kind of record             |
